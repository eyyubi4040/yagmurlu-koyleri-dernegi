import fs from "fs";
import path from "path";
import { Storage, type Bucket } from "@google-cloud/storage";
import {
  ANNOUNCEMENTS as SEED_ANNOUNCEMENTS,
  SPONSORS as SEED_SPONSORS,
  type Announcement,
  type SponsorItem,
} from "./data";

export type SubmissionType =
  | "membership"
  | "scholarship"
  | "contact"
  | "pledge"
  | "sponsor";

export interface SubmissionRecord {
  id: string;
  referenceCode: string;
  type: SubmissionType;
  status: "yeni" | "inceleniyor" | "onaylandi" | "reddedildi";
  createdAt: string;
  updatedAt?: string;
  adminNote?: string;
  payload: Record<string, unknown>;
}

const BUCKET_NAME = process.env.GCS_BUCKET || "eycodex";
const DATA_PREFIX = (process.env.GCS_DATA_PREFIX || "yagmurlu-koyleri-dernegi/data").replace(
  /^\/+|\/+$/g,
  ""
);
const LOCAL_FALLBACK_DIR = path.resolve(process.cwd(), "data");
const DEFAULT_LOCAL_GCP_KEY = "C:/Users/EyCodex/.gemini/config/gcp-key.json";

const COLLECTION_FILE_MAP: Record<SubmissionType, string> = {
  membership: "memberships.json",
  scholarship: "scholarships.json",
  contact: "contacts.json",
  pledge: "pledges.json",
  sponsor: "sponsors.json",
};

const PREFIX_MAP: Record<SubmissionType, string> = {
  membership: "UYE",
  scholarship: "BRS",
  contact: "ILT",
  pledge: "DST",
  sponsor: "REK",
};

interface GcpCredentials {
  project_id?: string;
  client_email: string;
  private_key: string;
}

let storageInitError: string | null = null;

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeCredentials(parsed: GcpCredentials): GcpCredentials | null {
  if (!parsed?.client_email || !parsed?.private_key) return null;
  return {
    ...parsed,
    private_key: parsed.private_key.replace(/\\n/g, "\n"),
  };
}

function resolveGcpCredentials(): GcpCredentials | null {
  storageInitError = null;
  const rawEnv =
    process.env.GCP_SERVICE_ACCOUNT_JSON?.trim() ||
    process.env.GCP_SERVICE_ACCOUNT_BASE64?.trim();

  if (rawEnv) {
    try {
      const cleaned = stripWrappingQuotes(rawEnv);
      const decoded = cleaned.startsWith("{")
        ? cleaned
        : Buffer.from(cleaned.replace(/\s+/g, ""), "base64").toString("utf-8");
      const parsed = normalizeCredentials(JSON.parse(decoded) as GcpCredentials);
      if (parsed) return parsed;
      storageInitError = "GCP_SERVICE_ACCOUNT_JSON içinde client_email veya private_key eksik.";
    } catch (err) {
      storageInitError = "GCP_SERVICE_ACCOUNT_JSON çözümlenemedi (JSON/Base64 formatını kontrol edin).";
      console.error("[GCS] GCP_SERVICE_ACCOUNT_JSON parse hatası:", err);
    }
  }

  const keyPaths = [
    process.env.GOOGLE_APPLICATION_CREDENTIALS,
    DEFAULT_LOCAL_GCP_KEY,
  ].filter(Boolean) as string[];

  for (const keyPath of keyPaths) {
    try {
      if (fs.existsSync(keyPath)) {
        const parsed = normalizeCredentials(
          JSON.parse(fs.readFileSync(keyPath, "utf-8")) as GcpCredentials
        );
        if (parsed) return parsed;
      }
    } catch (err) {
      console.error(`[GCS] Anahtar dosyası okunamadı (${keyPath}):`, err);
    }
  }

  if (!storageInitError) {
    storageInitError = "GCP_SERVICE_ACCOUNT_JSON ortam değişkeni tanımlı değil.";
  }
  return null;
}

async function withGcsRetry<T>(label: string, fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts) {
        const delayMs = attempt * 300;
        console.warn(`[GCS] ${label} deneme ${attempt} başarısız, ${delayMs}ms sonra tekrar deneniyor...`);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastErr;
}

let gcsBucket: Bucket | null = null;
let storageMode: "gcs" | "local-fallback" = "local-fallback";

function initGcs(): Bucket | null {
  if (gcsBucket) return gcsBucket;
  const creds = resolveGcpCredentials();
  if (!creds) {
    storageMode = "local-fallback";
    return null;
  }

  try {
    const storage = new Storage({
      projectId: creds.project_id || "white-cider-507013-e3",
      credentials: {
        client_email: creds.client_email,
        private_key: creds.private_key,
      },
    });
    gcsBucket = storage.bucket(BUCKET_NAME);
    storageMode = "gcs";
    return gcsBucket;
  } catch (err) {
    console.error("[GCS] Başlatma hatası, yerel yedek moda geçiliyor:", err);
    storageMode = "local-fallback";
    return null;
  }
}

// Initialize immediately on boot so mode is known for /api/health
initGcs();

// Per-collection write serialization queue to prevent concurrent overwrite races
const writeQueues = new Map<SubmissionType, Promise<unknown>>();

function enqueueCollectionWrite<T>(type: SubmissionType, task: () => Promise<T>): Promise<T> {
  const previous = writeQueues.get(type) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(task);
  writeQueues.set(type, next);
  return next;
}

// Short-lived in-memory cache per collection for fast stats & reads
interface CacheEntry {
  items: SubmissionRecord[];
  loadedAt: number;
}
const CACHE_TTL_MS = 60_000;
const collectionCache = new Map<SubmissionType, CacheEntry>();

function remoteObjectPath(type: SubmissionType): string {
  return `${DATA_PREFIX}/${COLLECTION_FILE_MAP[type]}`;
}

function localFilePath(type: SubmissionType): string {
  return path.join(LOCAL_FALLBACK_DIR, COLLECTION_FILE_MAP[type]);
}

export async function readCollection(
  type: SubmissionType,
  bypassCache = false,
  strict = false
): Promise<SubmissionRecord[]> {
  const cached = collectionCache.get(type);
  if (!bypassCache && cached && Date.now() - cached.loadedAt < CACHE_TTL_MS) {
    return cached.items;
  }

  const bucket = initGcs();
  if (bucket) {
    try {
      const items = await withGcsRetry(`read:${remoteObjectPath(type)}`, async () => {
        const file = bucket.file(remoteObjectPath(type));
        const [exists] = await file.exists();
        if (!exists) return [] as SubmissionRecord[];
        const [buffer] = await file.download();
        const parsed = JSON.parse(buffer.toString("utf-8")) as SubmissionRecord[];
        return Array.isArray(parsed) ? parsed : [];
      });
      collectionCache.set(type, { items, loadedAt: Date.now() });
      return items;
    } catch (err) {
      console.error(`[GCS] Okuma hatası (${remoteObjectPath(type)}):`, err);
      if (strict) throw err;
      return cached?.items ?? [];
    }
  }

  // Local fallback when no GCP credentials are provided
  try {
    const fp = localFilePath(type);
    if (!fs.existsSync(fp)) return [];
    const parsed = JSON.parse(fs.readFileSync(fp, "utf-8")) as SubmissionRecord[];
    const items = Array.isArray(parsed) ? parsed : [];
    collectionCache.set(type, { items, loadedAt: Date.now() });
    return items;
  } catch {
    return [];
  }
}

async function writeCollection(type: SubmissionType, items: SubmissionRecord[]): Promise<void> {
  const payload = JSON.stringify(items, null, 2);
  const bucket = initGcs();

  if (bucket) {
    await withGcsRetry(`write:${remoteObjectPath(type)}`, async () => {
      const file = bucket.file(remoteObjectPath(type));
      await file.save(payload, {
        resumable: false,
        contentType: "application/json; charset=utf-8",
        metadata: {
          cacheControl: "no-store, max-age=0",
        },
      });
    });
    collectionCache.set(type, { items, loadedAt: Date.now() });
    return;
  }

  if (!fs.existsSync(LOCAL_FALLBACK_DIR)) {
    fs.mkdirSync(LOCAL_FALLBACK_DIR, { recursive: true });
  }
  fs.writeFileSync(localFilePath(type), payload, "utf-8");
  collectionCache.set(type, { items, loadedAt: Date.now() });
}

export function generateReferenceCode(prefix: string): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `YKD-${prefix}-${year}-${rand}`;
}

export class DuplicateMembershipError extends Error {
  public readonly reason: "phone" | "name_village";
  public readonly existingMemberNo: string;

  constructor(reason: "phone" | "name_village", existingMemberNo: string, message: string) {
    super(message);
    this.name = "DuplicateMembershipError";
    this.reason = reason;
    this.existingMemberNo = existingMemberNo;
  }
}

export function normalizeMemberText(raw: string): string {
  return raw
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[âàá]/g, "a")
    .replace(/[îìí]/g, "i")
    .replace(/[ûùú]/g, "u")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeMemberPhoneKey(raw: string): string {
  const digits = raw.replace(/\D+/g, "");
  if (!digits) return "";
  if (digits.startsWith("0090") && digits.length >= 14) return digits.slice(-10);
  if (digits.startsWith("90") && digits.length === 12) return digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) return digits.slice(1);
  return digits;
}

function generateNextMemberNo(existing: SubmissionRecord[]): { memberNo: string; memberSeq: number } {
  const year = new Date().getFullYear();
  const used = new Set<string>();
  let maxSeq = 0;

  for (const item of existing) {
    if (item.referenceCode) used.add(item.referenceCode);
    const pNo = typeof item.payload.memberNo === "string" ? item.payload.memberNo : "";
    if (pNo) used.add(pNo);

    const pSeq = Number(item.payload.memberSeq);
    if (Number.isFinite(pSeq) && pSeq > maxSeq) {
      maxSeq = pSeq;
    }

    for (const code of [item.referenceCode, pNo]) {
      const m = /^YKD-\d{4}-(\d+)$/.exec(code);
      if (m) {
        const parsedSeq = Number(m[1]);
        if (Number.isFinite(parsedSeq) && parsedSeq > maxSeq) {
          maxSeq = parsedSeq;
        }
      }
    }
  }

  let seq = Math.max(maxSeq, existing.length) + 1;
  let candidate = `YKD-${year}-${String(seq).padStart(4, "0")}`;
  while (used.has(candidate)) {
    seq += 1;
    candidate = `YKD-${year}-${String(seq).padStart(4, "0")}`;
  }
  return { memberNo: candidate, memberSeq: seq };
}

function toTitleWordTr(word: string): string {
  if (!word) return "";
  const lower = word.toLocaleLowerCase("tr-TR");
  return lower.charAt(0).toLocaleUpperCase("tr-TR") + lower.slice(1);
}

export function formatTurkishMemberName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";

  // Preserve optional disambiguation suffix after " - " or "(" (e.g. "Ahmet Yılmaz - Hasan oğlu")
  const suffixMatch = cleaned.match(/^(.+?)(\s+-\s+.+|\s+\(.+\))$/);
  const mainPart = (suffixMatch ? suffixMatch[1] : cleaned).trim();
  const suffixPart = suffixMatch ? suffixMatch[2] : "";

  const words = mainPart.split(" ").filter(Boolean);
  let formattedMain = mainPart;
  if (words.length === 1) {
    formattedMain = toTitleWordTr(words[0]);
  } else if (words.length >= 2) {
    const firstNames = words.slice(0, -1).map(toTitleWordTr);
    const surname = words[words.length - 1].toLocaleUpperCase("tr-TR");
    formattedMain = [...firstNames, surname].join(" ");
  }

  if (!suffixPart) return formattedMain;
  const formattedSuffix = suffixPart.replace(/[A-Za-zÇĞİIÖŞÜçğıiöşü]+/g, (w) => toTitleWordTr(w));
  return `${formattedMain}${formattedSuffix}`;
}

export function formatTurkishCity(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  return cleaned.replace(/[A-Za-zÇĞİIÖŞÜçğıiöşü]+/g, (w) => toTitleWordTr(w));
}

export async function registerMembership(
  payload: Record<string, unknown>,
  initialStatus: SubmissionRecord["status"] = "yeni"
): Promise<SubmissionRecord> {
  const formattedFullName = formatTurkishMemberName(String(payload.fullName || ""));
  const formattedCity = formatTurkishCity(String(payload.city || ""));
  const newNameKey = normalizeMemberText(formattedFullName);
  const newVillageKey = normalizeMemberText(String(payload.village || ""));
  const newPhoneKey = normalizeMemberPhoneKey(String(payload.phone || ""));

  return enqueueCollectionWrite("membership", async () => {
    const existing = await readCollection("membership", true, true);
    const active = existing.filter((m) => m.status !== "reddedildi");

    // 1. Hard block: same normalized phone number
    if (newPhoneKey.length >= 10) {
      const phoneDup = active.find(
        (m) => normalizeMemberPhoneKey(String(m.payload.phone || "")) === newPhoneKey
      );
      if (phoneDup) {
        const code = String(phoneDup.payload.memberNo || phoneDup.referenceCode);
        throw new DuplicateMembershipError(
          "phone",
          code,
          `Bu telefon numarası ile kayıtlı bir üyelik zaten bulunuyor (Üye No: ${code}). Bilgi güncellemesi için dernek yönetimiyle iletişime geçebilirsiniz.`
        );
      }
    }

    // 2. Smart block: same normalized full name + same village
    if (newNameKey.length >= 3 && newVillageKey.length >= 2) {
      const nameDup = active.find(
        (m) =>
          normalizeMemberText(String(m.payload.fullName || "")) === newNameKey &&
          normalizeMemberText(String(m.payload.village || "")) === newVillageKey
      );
      if (nameDup) {
        const code = String(nameDup.payload.memberNo || nameDup.referenceCode);
        throw new DuplicateMembershipError(
          "name_village",
          code,
          `Bu ad soyad ve köy bilgisiyle kayıtlı bir üyemiz zaten bulunuyor (Üye No: ${code}). Aynı isimde farklı bir hemşehrimizseniz lütfen ikinci adınızı veya baba adınızı ekleyerek (örn: Ahmet YILMAZ - Hasan Oğlu) tekrar deneyiniz.`
        );
      }
    }

    const { memberNo, memberSeq } = generateNextMemberNo(existing);
    const record: SubmissionRecord = {
      id: crypto.randomUUID(),
      referenceCode: memberNo,
      type: "membership",
      status: initialStatus,
      createdAt: new Date().toISOString(),
      payload: {
        ...payload,
        fullName: formattedFullName,
        ...(formattedCity ? { city: formattedCity } : {}),
        memberNo,
        memberSeq,
      },
    };

    const updated = [record, ...existing];
    await writeCollection("membership", updated);
    return record;
  });
}

export async function saveSubmission(
  type: SubmissionType,
  payload: Record<string, unknown>,
  initialStatus: SubmissionRecord["status"] = "yeni"
): Promise<SubmissionRecord> {
  const record: SubmissionRecord = {
    id: crypto.randomUUID(),
    referenceCode: generateReferenceCode(PREFIX_MAP[type]),
    type,
    status: initialStatus,
    createdAt: new Date().toISOString(),
    payload,
  };

  return enqueueCollectionWrite(type, async () => {
    const existing = await readCollection(type, true, true);
    const updated = [record, ...existing];
    await writeCollection(type, updated);
    return record;
  });
}

export async function removeSubmissionById(
  type: SubmissionType,
  id: string
): Promise<boolean> {
  return enqueueCollectionWrite(type, async () => {
    const existing = await readCollection(type, true, true);
    const filtered = existing.filter((item) => item.id !== id);
    if (filtered.length === existing.length) return false;
    await writeCollection(type, filtered);
    return true;
  });
}

export async function updateSubmissionStatus(
  type: SubmissionType,
  id: string,
  status: SubmissionRecord["status"],
  adminNote?: string
): Promise<SubmissionRecord | null> {
  return enqueueCollectionWrite(type, async () => {
    const existing = await readCollection(type, true, true);
    let updatedRecord: SubmissionRecord | null = null;
    const next = existing.map((item) => {
      if (item.id !== id) return item;
      updatedRecord = {
        ...item,
        status,
        updatedAt: new Date().toISOString(),
        ...(adminNote !== undefined ? { adminNote } : {}),
      };
      return updatedRecord;
    });
    if (!updatedRecord) return null;
    await writeCollection(type, next);
    return updatedRecord;
  });
}

export async function getSubmissionStats() {
  const [memberships, scholarships, contacts, pledges, sponsors] = await Promise.all([
    readCollection("membership"),
    readCollection("scholarship"),
    readCollection("contact"),
    readCollection("pledge"),
    readCollection("sponsor"),
  ]);

  return {
    totalSubmissions:
      memberships.length +
      scholarships.length +
      contacts.length +
      pledges.length +
      sponsors.length,
    membershipCount: 412 + memberships.length,
    activeScholarships: 42 + scholarships.length,
    scholarshipFundPercent: Math.min(100, 78 + pledges.length * 2),
  };
}

export interface SpecialDayPost {
  id: string;
  category: "vefat" | "dugun" | "mevlid";
  status: "pending" | "approved";
  title: string;
  village: string;
  eventDate: string;
  eventTime: string;
  location: string;
  description: string;
  contactPhone?: string;
  imageUrl?: string;
  createdAt: string;
  expiresAt: string;
}

const VEFAT_RETENTION_DAYS = Number(process.env.VEFAT_RETENTION_DAYS || 15);
const EVENT_AFTER_DAYS = Number(process.env.EVENT_AFTER_DAYS || 2);
const PENDING_RETENTION_DAYS = Number(process.env.PENDING_RETENTION_DAYS || 7);

export function computeSpecialDayExpiry(
  category: SpecialDayPost["category"],
  eventDate: string,
  createdAtIso: string,
  status: SpecialDayPost["status"]
): string {
  const createdMs = Date.parse(createdAtIso) || Date.now();
  const parsedEventMs = Date.parse(eventDate);
  const eventMs = Number.isNaN(parsedEventMs) ? createdMs : parsedEventMs;

  if (status === "pending") {
    return new Date(createdMs + PENDING_RETENTION_DAYS * 86_400_000).toISOString();
  }
  if (category === "vefat") {
    const baseMs = Math.max(createdMs, eventMs);
    return new Date(baseMs + VEFAT_RETENTION_DAYS * 86_400_000).toISOString();
  }
  // Düğün / Nişan / Mevlid: stays live until 2 days after the event date (minimum 7 days if backdated)
  const afterEventMs = eventMs + EVENT_AFTER_DAYS * 86_400_000;
  const minMs = createdMs + 7 * 86_400_000;
  return new Date(Math.max(afterEventMs, minMs)).toISOString();
}

const SPECIAL_DAYS_OBJECT = `${DATA_PREFIX}/special-days.json`;
const SPECIAL_DAYS_LOCAL = path.join(LOCAL_FALLBACK_DIR, "special-days.json");
const SPECIAL_DAYS_UPLOAD_PREFIX = "yagmurlu-koyleri-dernegi/uploads/special-days";

let specialDaysWriteQueue: Promise<unknown> = Promise.resolve();
let specialDaysCache: { items: SpecialDayPost[]; loadedAt: number } | null = null;

const SEED_SPECIAL_DAYS: SpecialDayPost[] = [
  {
    id: "seed-dugun-1",
    category: "dugun",
    status: "approved",
    title: "Yağmurlu Havzası Hemşehri Düğün & Davetiye Panosu",
    village: "Tüm Yağmurlu Köyleri",
    eventDate: "2026-12-20",
    eventTime: "19:00",
    location: "Kırşehir — Düğün & Davet Salonları",
    description:
      "Düğün, nişan ve sünnet davetiyelerinizin görsellerini bu alana yükleyerek altı köyümüzdeki ve gurbetteki tüm hemşehrilerimize tek tıkla ulaştırabilirsiniz.",
    createdAt: "2026-12-01T10:00:00.000Z",
    expiresAt: "2099-12-31T23:59:59.000Z",
  },
  {
    id: "seed-vefat-1",
    category: "vefat",
    status: "approved",
    title: "Vefat & Taziye Bilgilendirme Köşesi (Örnek Kayıt)",
    village: "Yağmurlu Büyükoba",
    eventDate: "2026-12-04",
    eventTime: "Öğle Namazı",
    location: "Köy Camii & Mezarlığı — Kırşehir",
    description:
      "Vefat eden hemşehrilerimizin fotoğrafı, cenaze namazı vakti, defin yeri ve taziye bilgilerini saygıyla paylaşabileceğiniz ortak taziye panomuz hizmetinizdedir. Tüm geçmişlerimize Allah’tan rahmet dileriz.",
    createdAt: "2026-12-01T09:00:00.000Z",
    expiresAt: "2099-12-31T23:59:59.000Z",
  },
];

function normalizeSpecialDays(raw: SpecialDayPost[]): SpecialDayPost[] {
  return raw.map((item) => {
    const status = item.status === "pending" ? "pending" : "approved";
    const expiresAt =
      item.expiresAt ||
      computeSpecialDayExpiry(item.category, item.eventDate, item.createdAt, status);
    return {
      ...item,
      status,
      expiresAt,
    };
  });
}

function isExpiredPost(post: SpecialDayPost, nowMs = Date.now()): boolean {
  if (post.id.startsWith("seed-")) return false;
  const expMs = Date.parse(post.expiresAt);
  return !Number.isNaN(expMs) && expMs <= nowMs;
}

export async function deleteGcsUploadedImage(imageUrl?: string): Promise<boolean> {
  if (!imageUrl) return false;
  const expectedPrefix = `https://storage.googleapis.com/${BUCKET_NAME}/${SPECIAL_DAYS_UPLOAD_PREFIX}/`;

  if (imageUrl.startsWith(expectedPrefix)) {
    const remotePath = imageUrl.slice(`https://storage.googleapis.com/${BUCKET_NAME}/`.length);
    const bucket = initGcs();
    if (bucket) {
      try {
        await bucket.file(remotePath).delete({ ignoreNotFound: true });
        return true;
      } catch (err) {
        console.error(`[GCS] Görsel silinemedi (${remotePath}):`, err);
        return false;
      }
    }
  }

  if (imageUrl.startsWith("/uploads/special-days/")) {
    const localImg = path.resolve(process.cwd(), "public", imageUrl.replace(/^\/+/, ""));
    try {
      if (fs.existsSync(localImg)) {
        fs.unlinkSync(localImg);
        return true;
      }
    } catch {}
  }
  return false;
}

async function fetchPublicGcsJson<T>(remoteObject: string): Promise<T | null> {
  try {
    const res = await fetch(
      `https://storage.googleapis.com/${BUCKET_NAME}/${remoteObject}?t=${Date.now()}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function readSpecialDays(
  bypassCache = false,
  strict = false
): Promise<SpecialDayPost[]> {
  if (!bypassCache && specialDaysCache && Date.now() - specialDaysCache.loadedAt < CACHE_TTL_MS) {
    return specialDaysCache.items;
  }

  const bucket = initGcs();
  if (bucket) {
    try {
      const items = await withGcsRetry(`read:${SPECIAL_DAYS_OBJECT}`, async () => {
        const file = bucket.file(SPECIAL_DAYS_OBJECT);
        const [exists] = await file.exists();
        if (!exists) return SEED_SPECIAL_DAYS;
        const [buffer] = await file.download();
        const parsed = JSON.parse(buffer.toString("utf-8")) as SpecialDayPost[];
        return Array.isArray(parsed) ? normalizeSpecialDays(parsed) : SEED_SPECIAL_DAYS;
      });
      specialDaysCache = { items, loadedAt: Date.now() };
      return items;
    } catch (err) {
      console.error("[GCS] special-days okuma hatası:", err);
      if (strict) throw err;
      return specialDaysCache?.items ?? SEED_SPECIAL_DAYS;
    }
  }

  // Fallback 1: If this server has already saved local edits/deletes, honor them first!
  try {
    if (fs.existsSync(SPECIAL_DAYS_LOCAL)) {
      const parsed = JSON.parse(fs.readFileSync(SPECIAL_DAYS_LOCAL, "utf-8")) as SpecialDayPost[];
      if (Array.isArray(parsed)) {
        const items = normalizeSpecialDays(parsed);
        specialDaysCache = { items, loadedAt: Date.now() };
        return items;
      }
    }
  } catch {}

  // Fallback 2: Read directly from public GCS HTTPS URL (fresh deploy before GCP key is set)
  const publicData = await fetchPublicGcsJson<SpecialDayPost[]>(SPECIAL_DAYS_OBJECT);
  if (Array.isArray(publicData)) {
    const items = normalizeSpecialDays(publicData);
    specialDaysCache = { items, loadedAt: Date.now() };
    return items;
  }

  return SEED_SPECIAL_DAYS;
}

async function writeSpecialDays(items: SpecialDayPost[]): Promise<void> {
  const payload = JSON.stringify(items, null, 2);
  const bucket = initGcs();
  if (bucket) {
    await withGcsRetry(`write:${SPECIAL_DAYS_OBJECT}`, async () => {
      await bucket.file(SPECIAL_DAYS_OBJECT).save(payload, {
        resumable: false,
        contentType: "application/json; charset=utf-8",
        metadata: { cacheControl: "no-store, max-age=0" },
      });
    });
    specialDaysCache = { items, loadedAt: Date.now() };
    return;
  }

  if (!fs.existsSync(LOCAL_FALLBACK_DIR)) {
    fs.mkdirSync(LOCAL_FALLBACK_DIR, { recursive: true });
  }
  fs.writeFileSync(SPECIAL_DAYS_LOCAL, payload, "utf-8");
  specialDaysCache = { items, loadedAt: Date.now() };
}

export async function uploadSpecialDayImage(
  buffer: Buffer,
  contentType: string,
  ext: string
): Promise<string> {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase() || "jpg";
  const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`;
  const bucket = initGcs();

  if (bucket) {
    const remotePath = `${SPECIAL_DAYS_UPLOAD_PREFIX}/${fileName}`;
    await bucket.file(remotePath).save(buffer, {
      resumable: false,
      contentType,
      metadata: {
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
    return `https://storage.googleapis.com/${BUCKET_NAME}/${remotePath}`;
  }

  const localUploadDir = path.resolve(process.cwd(), "public", "uploads", "special-days");
  if (!fs.existsSync(localUploadDir)) {
    fs.mkdirSync(localUploadDir, { recursive: true });
  }
  fs.writeFileSync(path.join(localUploadDir, fileName), buffer);
  return `/uploads/special-days/${fileName}`;
}

export async function createSpecialDayPost(
  input: Omit<SpecialDayPost, "id" | "createdAt" | "expiresAt">
): Promise<SpecialDayPost> {
  const createdAt = new Date().toISOString();
  const post: SpecialDayPost = {
    ...input,
    id: `sd-${crypto.randomUUID().slice(0, 10)}`,
    createdAt,
    expiresAt: computeSpecialDayExpiry(input.category, input.eventDate, createdAt, input.status),
  };

  const task = specialDaysWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readSpecialDays(true, true);
    // Remove initial placeholder seed items once real posts arrive
    const realExisting = existing.filter((i) => !i.id.startsWith("seed-"));
    const updated = [post, ...realExisting];
    await writeSpecialDays(updated);
    return post;
  });
  specialDaysWriteQueue = task;
  return task;
}

export async function approveSpecialDayPost(id: string): Promise<SpecialDayPost | null> {
  const task = specialDaysWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readSpecialDays(true, true);
    let updatedPost: SpecialDayPost | null = null;
    const updated = existing.map((item) => {
      if (item.id === id) {
        const nowIso = new Date().toISOString();
        updatedPost = {
          ...item,
          status: "approved",
          expiresAt: computeSpecialDayExpiry(item.category, item.eventDate, nowIso, "approved"),
        };
        return updatedPost;
      }
      return item;
    });
    if (!updatedPost) return null;
    await writeSpecialDays(updated);
    return updatedPost;
  });
  specialDaysWriteQueue = task;
  return task;
}

export async function deleteSpecialDayPost(id: string): Promise<boolean> {
  const task = specialDaysWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readSpecialDays(true, true);
    const target = existing.find((item) => item.id === id);
    if (!target) return false;

    const filtered = existing.filter((item) => item.id !== id);
    await writeSpecialDays(filtered);
    // Physically delete uploaded photo / invitation from Google Cloud Storage so bucket never bloats
    if (target.imageUrl) {
      await deleteGcsUploadedImage(target.imageUrl);
    }
    return true;
  });
  specialDaysWriteQueue = task;
  return task;
}

export async function cleanupExpiredSpecialDays(): Promise<{
  removedPosts: number;
  removedImages: number;
  removedOrphans: number;
}> {
  const task = specialDaysWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readSpecialDays(true, true);
    const nowMs = Date.now();
    const expired = existing.filter((item) => isExpiredPost(item, nowMs));
    const active = existing.filter((item) => !isExpiredPost(item, nowMs));

    let removedImages = 0;
    if (expired.length > 0) {
      await writeSpecialDays(active);
      for (const item of expired) {
        if (item.imageUrl && (await deleteGcsUploadedImage(item.imageUrl))) {
          removedImages++;
        }
      }
    }

    // Sweep any unreferenced orphan uploads inside uploads/special-days/ older than 5 minutes
    let removedOrphans = 0;
    const bucket = initGcs();
    if (bucket) {
      try {
        const referencedUrls = new Set(
          active.map((p) => p.imageUrl).filter(Boolean) as string[]
        );
        const [files] = await bucket.getFiles({ prefix: `${SPECIAL_DAYS_UPLOAD_PREFIX}/` });
        for (const f of files) {
          if (f.name.endsWith("/")) continue;
          const publicUrl = `https://storage.googleapis.com/${BUCKET_NAME}/${f.name}`;
          if (referencedUrls.has(publicUrl)) continue;
          const updatedAt = f.metadata.updated ? Date.parse(String(f.metadata.updated)) : 0;
          if (updatedAt && nowMs - updatedAt < 5 * 60_000) continue;
          await f.delete({ ignoreNotFound: true });
          removedOrphans++;
        }
      } catch (err) {
        console.error("[GCS] Sahipsiz görsel temizliği hatası:", err);
      }
    }

    return {
      removedPosts: expired.length,
      removedImages,
      removedOrphans,
    };
  });
  specialDaysWriteQueue = task;
  return task;
}

const CMS_SPONSORS_OBJECT = `${DATA_PREFIX}/cms-sponsors.json`;
const CMS_SPONSORS_LOCAL = path.join(LOCAL_FALLBACK_DIR, "cms-sponsors.json");
const CMS_ANNOUNCEMENTS_OBJECT = `${DATA_PREFIX}/cms-announcements.json`;
const CMS_ANNOUNCEMENTS_LOCAL = path.join(LOCAL_FALLBACK_DIR, "cms-announcements.json");
const CMS_UPLOADS_PREFIX = "yagmurlu-koyleri-dernegi/uploads/cms";

let cmsSponsorsCache: { items: SponsorItem[]; loadedAt: number } | null = null;
let cmsAnnouncementsCache: { items: Announcement[]; loadedAt: number } | null = null;
let cmsWriteQueue: Promise<unknown> = Promise.resolve();

export async function uploadCmsMedia(
  folder: "sponsors" | "announcements",
  buffer: Buffer,
  contentType: string,
  ext: string
): Promise<string> {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase() || "png";
  const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`;
  const bucket = initGcs();

  if (bucket) {
    const remotePath = `${CMS_UPLOADS_PREFIX}/${folder}/${fileName}`;
    await bucket.file(remotePath).save(buffer, {
      resumable: false,
      contentType,
      metadata: { cacheControl: "public, max-age=31536000, immutable" },
    });
    return `https://storage.googleapis.com/${BUCKET_NAME}/${remotePath}`;
  }

  const localDir = path.resolve(process.cwd(), "public", "uploads", "cms", folder);
  if (!fs.existsSync(localDir)) fs.mkdirSync(localDir, { recursive: true });
  fs.writeFileSync(path.join(localDir, fileName), buffer);
  return `/uploads/cms/${folder}/${fileName}`;
}

async function deleteCmsMediaUrl(url?: string): Promise<void> {
  if (!url) return;
  const gcsPrefix = `https://storage.googleapis.com/${BUCKET_NAME}/${CMS_UPLOADS_PREFIX}/`;
  if (url.startsWith(gcsPrefix)) {
    const remotePath = url.slice(`https://storage.googleapis.com/${BUCKET_NAME}/`.length);
    const bucket = initGcs();
    if (bucket) {
      try {
        await bucket.file(remotePath).delete({ ignoreNotFound: true });
      } catch {}
    }
  }
}

export async function readCmsSponsors(
  bypassCache = false,
  strict = false
): Promise<SponsorItem[]> {
  if (!bypassCache && cmsSponsorsCache && Date.now() - cmsSponsorsCache.loadedAt < CACHE_TTL_MS) {
    return cmsSponsorsCache.items;
  }

  const bucket = initGcs();
  if (bucket) {
    try {
      const items = await withGcsRetry(`read:${CMS_SPONSORS_OBJECT}`, async () => {
        const file = bucket.file(CMS_SPONSORS_OBJECT);
        const [exists] = await file.exists();
        if (!exists) return SEED_SPONSORS;
        const [buf] = await file.download();
        const parsed = JSON.parse(buf.toString("utf-8")) as SponsorItem[];
        return Array.isArray(parsed) ? parsed : SEED_SPONSORS;
      });
      cmsSponsorsCache = { items, loadedAt: Date.now() };
      return items;
    } catch (err) {
      console.error("[GCS] cms-sponsors okuma hatası:", err);
      if (strict) throw err;
      return cmsSponsorsCache?.items ?? SEED_SPONSORS;
    }
  }

  // Honor local edits/deletes first when running without GCP credentials
  try {
    if (fs.existsSync(CMS_SPONSORS_LOCAL)) {
      const parsed = JSON.parse(fs.readFileSync(CMS_SPONSORS_LOCAL, "utf-8")) as SponsorItem[];
      if (Array.isArray(parsed)) {
        cmsSponsorsCache = { items: parsed, loadedAt: Date.now() };
        return parsed;
      }
    }
  } catch {}

  const publicSponsors = await fetchPublicGcsJson<SponsorItem[]>(CMS_SPONSORS_OBJECT);
  if (Array.isArray(publicSponsors)) {
    cmsSponsorsCache = { items: publicSponsors, loadedAt: Date.now() };
    return publicSponsors;
  }

  return SEED_SPONSORS;
}

async function writeCmsSponsors(items: SponsorItem[]): Promise<void> {
  const payload = JSON.stringify(items, null, 2);
  const bucket = initGcs();
  if (bucket) {
    await withGcsRetry(`write:${CMS_SPONSORS_OBJECT}`, async () => {
      await bucket.file(CMS_SPONSORS_OBJECT).save(payload, {
        resumable: false,
        contentType: "application/json; charset=utf-8",
        metadata: { cacheControl: "no-store, max-age=0" },
      });
    });
  } else {
    if (!fs.existsSync(LOCAL_FALLBACK_DIR)) fs.mkdirSync(LOCAL_FALLBACK_DIR, { recursive: true });
    fs.writeFileSync(CMS_SPONSORS_LOCAL, payload, "utf-8");
  }
  cmsSponsorsCache = { items, loadedAt: Date.now() };
}

export async function addCmsSponsor(input: Omit<SponsorItem, "id">): Promise<SponsorItem> {
  const item: SponsorItem = { ...input, id: `sp-${crypto.randomUUID().slice(0, 8)}` };
  const task = cmsWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readCmsSponsors(true, true);
    const updated = [item, ...existing];
    await writeCmsSponsors(updated);
    return item;
  });
  cmsWriteQueue = task;
  return task;
}

export async function updateCmsSponsorTier(
  id: string,
  tier: SponsorItem["tier"]
): Promise<SponsorItem | null> {
  const task = cmsWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readCmsSponsors(true, true);
    let updatedItem: SponsorItem | null = null;
    const updated = existing.map((s) => {
      if (s.id !== id) return s;
      updatedItem = { ...s, tier };
      return updatedItem;
    });
    if (!updatedItem) return null;
    await writeCmsSponsors(updated);
    return updatedItem;
  });
  cmsWriteQueue = task;
  return task;
}

export async function deleteCmsSponsor(id: string): Promise<boolean> {
  const task = cmsWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readCmsSponsors(true, true);
    const target = existing.find((s) => s.id === id);
    if (!target) return false;
    const updated = existing.filter((s) => s.id !== id);
    await writeCmsSponsors(updated);
    await deleteCmsMediaUrl(target.logoDark);
    await deleteCmsMediaUrl(target.logoLight);
    return true;
  });
  cmsWriteQueue = task;
  return task;
}

export async function readCmsAnnouncements(
  bypassCache = false,
  strict = false
): Promise<Announcement[]> {
  if (
    !bypassCache &&
    cmsAnnouncementsCache &&
    Date.now() - cmsAnnouncementsCache.loadedAt < CACHE_TTL_MS
  ) {
    return cmsAnnouncementsCache.items;
  }

  const bucket = initGcs();
  if (bucket) {
    try {
      const items = await withGcsRetry(`read:${CMS_ANNOUNCEMENTS_OBJECT}`, async () => {
        const file = bucket.file(CMS_ANNOUNCEMENTS_OBJECT);
        const [exists] = await file.exists();
        if (!exists) return SEED_ANNOUNCEMENTS;
        const [buf] = await file.download();
        const parsed = JSON.parse(buf.toString("utf-8")) as Announcement[];
        return Array.isArray(parsed) ? parsed : SEED_ANNOUNCEMENTS;
      });
      cmsAnnouncementsCache = { items, loadedAt: Date.now() };
      return items;
    } catch (err) {
      console.error("[GCS] cms-announcements okuma hatası:", err);
      if (strict) throw err;
      return cmsAnnouncementsCache?.items ?? SEED_ANNOUNCEMENTS;
    }
  }

  // Honor local edits/deletes first when running without GCP credentials
  try {
    if (fs.existsSync(CMS_ANNOUNCEMENTS_LOCAL)) {
      const parsed = JSON.parse(fs.readFileSync(CMS_ANNOUNCEMENTS_LOCAL, "utf-8")) as Announcement[];
      if (Array.isArray(parsed)) {
        cmsAnnouncementsCache = { items: parsed, loadedAt: Date.now() };
        return parsed;
      }
    }
  } catch {}

  const publicAnns = await fetchPublicGcsJson<Announcement[]>(CMS_ANNOUNCEMENTS_OBJECT);
  if (Array.isArray(publicAnns)) {
    cmsAnnouncementsCache = { items: publicAnns, loadedAt: Date.now() };
    return publicAnns;
  }

  return SEED_ANNOUNCEMENTS;
}

async function writeCmsAnnouncements(items: Announcement[]): Promise<void> {
  const payload = JSON.stringify(items, null, 2);
  const bucket = initGcs();
  if (bucket) {
    await withGcsRetry(`write:${CMS_ANNOUNCEMENTS_OBJECT}`, async () => {
      await bucket.file(CMS_ANNOUNCEMENTS_OBJECT).save(payload, {
        resumable: false,
        contentType: "application/json; charset=utf-8",
        metadata: { cacheControl: "no-store, max-age=0" },
      });
    });
  } else {
    if (!fs.existsSync(LOCAL_FALLBACK_DIR)) fs.mkdirSync(LOCAL_FALLBACK_DIR, { recursive: true });
    fs.writeFileSync(CMS_ANNOUNCEMENTS_LOCAL, payload, "utf-8");
  }
  cmsAnnouncementsCache = { items, loadedAt: Date.now() };
}

export async function addCmsAnnouncement(
  input: Omit<Announcement, "id" | "slug">
): Promise<Announcement> {
  const slugBase = input.title
    .toLocaleLowerCase("tr-TR")
    .replace(/[^a-z0-9ğüşıöç\s-]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 50);
  const item: Announcement = {
    ...input,
    id: `ann-${crypto.randomUUID().slice(0, 8)}`,
    slug: `${slugBase || "duyuru"}-${Date.now().toString().slice(-4)}`,
  };
  const task = cmsWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readCmsAnnouncements(true, true);
    const updated = [item, ...existing];
    await writeCmsAnnouncements(updated);
    return item;
  });
  cmsWriteQueue = task;
  return task;
}

export async function deleteCmsAnnouncement(id: string): Promise<boolean> {
  const task = cmsWriteQueue.catch(() => undefined).then(async () => {
    const existing = await readCmsAnnouncements(true, true);
    const target = existing.find((a) => a.id === id);
    if (!target) return false;
    const updated = existing.filter((a) => a.id !== id);
    await writeCmsAnnouncements(updated);
    await deleteCmsMediaUrl(target.imageUrl);
    return true;
  });
  cmsWriteQueue = task;
  return task;
}

export interface SiteSettings {
  whatsappPhone: string;
  phoneDisplay: string;
  updatedAt?: string;
}

const SITE_SETTINGS_OBJECT = `${DATA_PREFIX}/site-settings.json`;
const SITE_SETTINGS_LOCAL = path.join(LOCAL_FALLBACK_DIR, "site-settings.json");

let siteSettingsCache: { value: SiteSettings; loadedAt: number } | null = null;

export function normalizeTurkishWhatsappPhone(raw: string): string {
  const digits = raw.replace(/\D+/g, "");
  if (!digits) return "";
  if (digits.startsWith("0090") && digits.length >= 14) return digits.slice(2);
  if (digits.startsWith("90") && digits.length >= 12) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `9${digits}`;
  if (digits.length === 10 && digits.startsWith("5")) return `90${digits}`;
  return digits;
}

export function formatTurkishPhoneDisplay(normalizedDigits: string): string {
  const digits = normalizeTurkishWhatsappPhone(normalizedDigits);
  if (digits === "905000000000") return "+90 (500) 000 00 00 (Demo)";
  if (digits.startsWith("90") && digits.length === 12) {
    const local = digits.slice(2);
    return `+90 (${local.slice(0, 3)}) ${local.slice(3, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
  }
  return `+${digits}`;
}

function getDefaultSiteSettings(): SiteSettings {
  const envWa = normalizeTurkishWhatsappPhone(process.env.WHATSAPP_PHONE || "");
  const whatsappPhone = envWa.length >= 10 ? envWa : "905000000000";
  return {
    whatsappPhone,
    phoneDisplay: formatTurkishPhoneDisplay(whatsappPhone),
  };
}

export async function readSiteSettings(bypassCache = false): Promise<SiteSettings> {
  if (
    !bypassCache &&
    siteSettingsCache &&
    Date.now() - siteSettingsCache.loadedAt < CACHE_TTL_MS
  ) {
    return siteSettingsCache.value;
  }

  const fallback = getDefaultSiteSettings();
  const bucket = initGcs();
  if (bucket) {
    try {
      const file = bucket.file(SITE_SETTINGS_OBJECT);
      const [exists] = await file.exists();
      if (!exists) {
        siteSettingsCache = { value: fallback, loadedAt: Date.now() };
        return fallback;
      }
      const [buf] = await file.download();
      const parsed = JSON.parse(buf.toString("utf-8")) as Partial<SiteSettings>;
      const wa = normalizeTurkishWhatsappPhone(parsed.whatsappPhone || "") || fallback.whatsappPhone;
      const merged: SiteSettings = {
        whatsappPhone: wa,
        phoneDisplay: parsed.phoneDisplay?.trim() || formatTurkishPhoneDisplay(wa),
        updatedAt: parsed.updatedAt,
      };
      siteSettingsCache = { value: merged, loadedAt: Date.now() };
      return merged;
    } catch {
      return siteSettingsCache?.value ?? fallback;
    }
  }

  // Honor local saved settings first when running without GCP credentials
  try {
    if (fs.existsSync(SITE_SETTINGS_LOCAL)) {
      const parsed = JSON.parse(fs.readFileSync(SITE_SETTINGS_LOCAL, "utf-8")) as Partial<SiteSettings>;
      if (parsed && parsed.whatsappPhone) {
        const wa = normalizeTurkishWhatsappPhone(parsed.whatsappPhone) || fallback.whatsappPhone;
        const merged: SiteSettings = {
          whatsappPhone: wa,
          phoneDisplay: parsed.phoneDisplay?.trim() || formatTurkishPhoneDisplay(wa),
          updatedAt: parsed.updatedAt,
        };
        siteSettingsCache = { value: merged, loadedAt: Date.now() };
        return merged;
      }
    }
  } catch {}

  const publicSettings = await fetchPublicGcsJson<Partial<SiteSettings>>(SITE_SETTINGS_OBJECT);
  if (publicSettings && publicSettings.whatsappPhone) {
    const wa = normalizeTurkishWhatsappPhone(publicSettings.whatsappPhone) || fallback.whatsappPhone;
    const merged: SiteSettings = {
      whatsappPhone: wa,
      phoneDisplay: publicSettings.phoneDisplay?.trim() || formatTurkishPhoneDisplay(wa),
      updatedAt: publicSettings.updatedAt,
    };
    siteSettingsCache = { value: merged, loadedAt: Date.now() };
    return merged;
  }

  return fallback;
}

export async function saveSiteSettings(input: {
  whatsappPhone: string;
  phoneDisplay?: string;
}): Promise<SiteSettings> {
  const normalized = normalizeTurkishWhatsappPhone(input.whatsappPhone);
  const next: SiteSettings = {
    whatsappPhone: normalized,
    phoneDisplay: input.phoneDisplay?.trim() || formatTurkishPhoneDisplay(normalized),
    updatedAt: new Date().toISOString(),
  };

  const task = cmsWriteQueue.catch(() => undefined).then(async () => {
    const payload = JSON.stringify(next, null, 2);
    const bucket = initGcs();
    if (bucket) {
      await withGcsRetry(`write:${SITE_SETTINGS_OBJECT}`, async () => {
        await bucket.file(SITE_SETTINGS_OBJECT).save(payload, {
          resumable: false,
          contentType: "application/json; charset=utf-8",
          metadata: { cacheControl: "no-store, max-age=0" },
        });
      });
    } else {
      if (!fs.existsSync(LOCAL_FALLBACK_DIR)) fs.mkdirSync(LOCAL_FALLBACK_DIR, { recursive: true });
      fs.writeFileSync(SITE_SETTINGS_LOCAL, payload, "utf-8");
    }
    siteSettingsCache = { value: next, loadedAt: Date.now() };
    return next;
  });

  cmsWriteQueue = task;
  return task;
}

export function getStorageInfo() {
  return {
    mode: storageMode,
    bucket: storageMode === "gcs" ? BUCKET_NAME : null,
    prefix: storageMode === "gcs" ? `${DATA_PREFIX}/` : "local:data/",
    error: storageMode === "gcs" ? null : storageInitError,
  };
}
