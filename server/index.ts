import path from "path";
import fs from "fs";
import { z } from "zod";
import {
  AD_PACKAGES,
  ANNOUNCEMENTS,
  BANK_INFO,
  BOARD_MEMBERS,
  FAQ_ITEMS,
  SPONSORS,
  TRANSPARENCY_METRICS,
  VILLAGES,
} from "./data";
import {
  addCmsAnnouncement,
  addCmsSponsor,
  approveSpecialDayPost,
  cleanupExpiredSpecialDays,
  createSpecialDayPost,
  deleteCmsAnnouncement,
  deleteCmsSponsor,
  deleteSpecialDayPost,
  DuplicateMembershipError,
  getStorageInfo,
  getSubmissionStats,
  normalizeTurkishWhatsappPhone,
  readCmsAnnouncements,
  readCmsSponsors,
  readCollection,
  readSiteSettings,
  readSpecialDays,
  registerMembership,
  removeSubmissionById,
  saveSiteSettings,
  saveSubmission,
  type SubmissionType,
  updateCmsSponsorTier,
  updateSubmissionStatus,
  uploadCmsMedia,
  uploadSpecialDayImage,
} from "./storage";

const PORT = Number(process.env.PORT || (process.env.NODE_ENV === "production" ? 3000 : 3040));
const ADMIN_PIN = process.env.ADMIN_PIN || "201840";
const DIST_DIR = path.resolve(process.cwd(), "dist");
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB

const specialDaySchema = z.object({
  category: z.enum(["vefat", "dugun", "mevlid"]),
  title: z.string().trim().min(4, "Başlık / kişi veya aile adı en az 4 karakter olmalıdır.").max(140),
  village: z.string().trim().min(2, "Lütfen köy seçiniz.").max(80),
  eventDate: z.string().trim().min(4, "Tarih bilgisi zorunludur.").max(30),
  eventTime: z.string().trim().min(2, "Saat veya namaz vakti belirtiniz.").max(40),
  location: z.string().trim().min(3, "Cami, köy veya salon yer bilgisini giriniz.").max(140),
  description: z.string().trim().min(10, "Açıklama veya davet/taziye metni en az 10 karakter olmalıdır.").max(1000),
  contactPhone: z.string().trim().max(25).optional().default(""),
});

const membershipSchema = z.object({
  fullName: z.string().trim().min(3, "Ad soyad en az 3 karakter olmalıdır.").max(100),
  phone: z.string().trim().min(10, "Geçerli bir telefon numarası giriniz.").max(20),
  email: z.string().trim().email("Geçerli bir e-posta adresi giriniz.").optional().or(z.literal("")),
  village: z.string().trim().min(2, "Lütfen bağlı olduğunuz köyü seçiniz."),
  city: z.string().trim().min(2, "Yaşadığınız şehir veya ülkeyi belirtiniz.").max(80),
  rolePreference: z.string().trim().max(60).optional().default("Dernek Üyesi"),
  note: z.string().trim().max(500).optional().default(""),
  website: z.string().max(0).optional(), // Honeypot spam protection
});

const scholarshipSchema = z.object({
  studentName: z.string().trim().min(3, "Öğrenci adı soyadı en az 3 karakter olmalıdır.").max(100),
  phone: z.string().trim().min(10, "Geçerli bir iletişim telefonu giriniz.").max(20),
  email: z.string().trim().email("Geçerli bir e-posta adresi giriniz."),
  village: z.string().trim().min(2, "Köy seçimi zorunludur."),
  university: z.string().trim().min(3, "Üniversite adını giriniz.").max(120),
  department: z.string().trim().min(2, "Bölüm adını giriniz.").max(120),
  grade: z.string().trim().min(1, "Sınıf bilgisini seçiniz."),
  statement: z.string().trim().min(20, "Kısa tanıtım metni en az 20 karakter olmalıdır.").max(800),
  website: z.string().max(0).optional(),
});

const contactSchema = z.object({
  fullName: z.string().trim().min(3, "Ad soyad en az 3 karakter olmalıdır.").max(100),
  phone: z.string().trim().min(10, "Geçerli bir telefon numarası giriniz.").max(20),
  topic: z.enum(["genel", "taziye-bildirimi", "burs-destegi", "senlik-organizasyon", "uyelik"]),
  message: z.string().trim().min(10, "Mesajınız en az 10 karakter olmalıdır.").max(1000),
  website: z.string().max(0).optional(),
});

const pledgeSchema = z.object({
  donorName: z.string().trim().min(2, "Ad soyad veya unvan giriniz.").max(100),
  phone: z.string().trim().min(10, "Geçerli bir telefon numarası giriniz.").max(20),
  fundType: z.enum(["ogrenci-bursu", "kis-dayanisma", "senlik-kultur", "genel-dernek"]),
  amount: z.number().min(100, "En az 100 TL destek tutarı belirtebilirsiniz.").max(500000),
  recurring: z.boolean().default(false),
});

const sponsorInquirySchema = z.object({
  companyName: z.string().trim().min(2, "Firma veya işletme adını giriniz.").max(120),
  contactName: z.string().trim().min(3, "Yetkili ad soyad en az 3 karakter olmalıdır.").max(100),
  phone: z.string().trim().min(10, "Geçerli bir telefon numarası giriniz.").max(20),
  sector: z.string().trim().min(2, "Sektör bilgisini giriniz.").max(80),
  city: z.string().trim().min(2, "Şehir bilgisini giriniz.").max(60),
  packageId: z.enum(["rehber", "altin", "platin"]),
  billingCycle: z.enum(["aylik", "yillik"]),
  slotCode: z.string().trim().max(30).optional().default(""),
  note: z.string().trim().max(600).optional().default(""),
});

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const map: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".json": "application/json; charset=utf-8",
    ".woff2": "font/woff2",
  };
  return map[ext] || "application/octet-stream";
}

function resolveStaticFile(pathname: string): string | null {
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const distCandidate = path.join(DIST_DIR, safePath);
  if (fs.existsSync(distCandidate) && fs.statSync(distCandidate).isFile()) {
    return distCandidate;
  }
  const publicCandidate = path.join(PUBLIC_DIR, safePath);
  if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
    return publicCandidate;
  }
  return null;
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const { pathname } = url;

    // API Routes
    if (pathname === "/api/health") {
      return jsonResponse({
        status: "ok",
        runtime: `Bun ${Bun.version}`,
        service: "yagmurlu-koyleri-dernegi",
        storage: getStorageInfo(),
        timestamp: new Date().toISOString(),
      });
    }

    if (pathname === "/api/site-data" && req.method === "GET") {
      const [announcements, sponsors, allSpecialDays, liveStats, siteSettings] = await Promise.all([
        readCmsAnnouncements(true),
        readCmsSponsors(true),
        readSpecialDays(true),
        getSubmissionStats(),
        readSiteSettings(true),
      ]);
      return jsonResponse({
        villages: VILLAGES,
        announcements,
        metrics: TRANSPARENCY_METRICS,
        board: BOARD_MEMBERS,
        faq: FAQ_ITEMS,
        bankInfo: {
          ...BANK_INFO,
          whatsappPhone: siteSettings.whatsappPhone,
          phone: siteSettings.phoneDisplay || BANK_INFO.phone,
        },
        sponsors,
        adPackages: AD_PACKAGES,
        specialDays: allSpecialDays.filter((i) => i.status === "approved"),
        liveStats,
      });
    }

    if (pathname === "/api/special-days" && req.method === "GET") {
      const cat = url.searchParams.get("category");
      const includePending = url.searchParams.get("includePending") === "true";
      const providedPin = req.headers.get("x-admin-pin") || "";

      if (includePending && providedPin !== ADMIN_PIN) {
        return jsonResponse(
          { ok: false, message: "Yönetici PIN kodu hatalı." },
          401
        );
      }

      let items = await readSpecialDays(includePending);
      if (!includePending) {
        items = items.filter((item) => item.status === "approved");
      }
      if (cat && cat !== "tumu") {
        items = items.filter((item) => item.category === cat);
      }

      const pendingCount = includePending
        ? items.filter((i) => i.status === "pending").length
        : 0;

      return jsonResponse({ items, total: items.length, pendingCount });
    }

    if (pathname === "/api/special-days" && req.method === "POST") {
      try {
        const providedPin = req.headers.get("x-admin-pin") || "";
        const isAdminPost = providedPin === ADMIN_PIN;
        const formData = await req.formData();
        const rawFields = {
          category: String(formData.get("category") || ""),
          title: String(formData.get("title") || ""),
          village: String(formData.get("village") || ""),
          eventDate: String(formData.get("eventDate") || ""),
          eventTime: String(formData.get("eventTime") || ""),
          location: String(formData.get("location") || ""),
          description: String(formData.get("description") || ""),
          contactPhone: String(formData.get("contactPhone") || ""),
        };

        const parsed = specialDaySchema.safeParse(rawFields);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: "Lütfen tüm zorunlu alanları kontrol ediniz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }

        let imageUrl: string | undefined;
        const maybeFile = formData.get("image");
        if (maybeFile && typeof maybeFile !== "string" && maybeFile.size > 0) {
          const ext = ALLOWED_IMAGE_MIME[maybeFile.type];
          if (!ext) {
            return jsonResponse(
              { ok: false, message: "Yalnızca JPG, PNG veya WEBP görsel yükleyebilirsiniz." },
              400
            );
          }
          if (maybeFile.size > MAX_IMAGE_BYTES) {
            return jsonResponse(
              { ok: false, message: "Görsel boyutu en fazla 6 MB olabilir." },
              400
            );
          }
          const arrayBuf = await maybeFile.arrayBuffer();
          imageUrl = await uploadSpecialDayImage(Buffer.from(arrayBuf), maybeFile.type, ext);
        }

        const post = await createSpecialDayPost({
          ...parsed.data,
          status: isAdminPost ? "approved" : "pending",
          contactPhone: parsed.data.contactPhone || undefined,
          imageUrl,
        });

        return jsonResponse(
          {
            ok: true,
            post,
            requiresApproval: !isAdminPost,
            message: isAdminPost
              ? "Yönetici yetkisiyle ilan doğrudan yayınlandı."
              : "Paylaşımınız güvenle alındı. Dernek yönetici onayının ardından sitede yayınlanacaktır.",
          },
          201
        );
      } catch (err) {
        console.error("[API] /api/special-days POST hatası:", err);
        return jsonResponse(
          { ok: false, message: "Paylaşım kaydedilirken bir hata oluştu." },
          500
        );
      }
    }

    if (
      pathname.startsWith("/api/special-days/") &&
      pathname.endsWith("/approve") &&
      req.method === "PATCH"
    ) {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse(
          { ok: false, message: "Yetkisiz işlem: Geçerli yönetici PIN kodu giriniz." },
          401
        );
      }
      const id = pathname
        .slice("/api/special-days/".length, -"/approve".length)
        .trim();
      const approved = await approveSpecialDayPost(id);
      if (!approved) {
        return jsonResponse({ ok: false, message: "Onaylanacak kayıt bulunamadı." }, 404);
      }
      return jsonResponse({
        ok: true,
        post: approved,
        message: "Paylaşım onaylandı ve sitede yayına alındı.",
      });
    }

    if (pathname === "/api/special-days/cleanup" && req.method === "POST") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse(
          { ok: false, message: "Yetkisiz işlem: Geçerli yönetici PIN kodu giriniz." },
          401
        );
      }
      const report = await cleanupExpiredSpecialDays();
      return jsonResponse({
        ok: true,
        ...report,
        message: `Otomatik temizlik tamamlandı: ${report.removedPosts} süresi dolan ilan, ${report.removedImages + report.removedOrphans} bulut görseli temizlendi.`,
      });
    }

    if (pathname.startsWith("/api/special-days/") && req.method === "DELETE") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse(
          { ok: false, message: "Yetkisiz işlem: Geçerli yönetici PIN kodu giriniz." },
          401
        );
      }
      const id = pathname.slice("/api/special-days/".length).trim();
      const deleted = await deleteSpecialDayPost(id);
      if (!deleted) {
        return jsonResponse({ ok: false, message: "Kayıt bulunamadı." }, 404);
      }
      return jsonResponse({ ok: true, message: "Paylaşım panodan kaldırıldı." });
    }

    if (pathname === "/api/announcements" && req.method === "GET") {
      const category = url.searchParams.get("category");
      const query = url.searchParams.get("q")?.trim().toLocaleLowerCase("tr-TR") || "";
      let items = await readCmsAnnouncements(true);
      if (category && category !== "Tümü") {
        items = items.filter((item) => item.category === category);
      }
      if (query) {
        items = items.filter(
          (item) =>
            item.title.toLocaleLowerCase("tr-TR").includes(query) ||
            item.excerpt.toLocaleLowerCase("tr-TR").includes(query) ||
            item.village.toLocaleLowerCase("tr-TR").includes(query)
        );
      }
      return jsonResponse({ items, total: items.length });
    }

    // ADMIN PANEL API ROUTES (Protected by X-Admin-Pin)
    if (pathname === "/api/admin/overview" && req.method === "GET") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yönetici PIN kodu hatalı." }, 401);
      }
      const [
        sponsors,
        announcements,
        specialDays,
        memberships,
        scholarships,
        contacts,
        pledges,
        sponsorInquiries,
        siteSettings,
      ] = await Promise.all([
        readCmsSponsors(true),
        readCmsAnnouncements(true),
        readSpecialDays(true),
        readCollection("membership", true),
        readCollection("scholarship", true),
        readCollection("contact", true),
        readCollection("pledge", true),
        readCollection("sponsor", true),
        readSiteSettings(true),
      ]);

      return jsonResponse({
        ok: true,
        sponsors,
        announcements,
        specialDays,
        memberships,
        scholarships,
        contacts,
        pledges,
        sponsorInquiries,
        siteSettings,
        storage: getStorageInfo(),
      });
    }

    if (pathname.startsWith("/api/admin/submissions/") && (req.method === "PATCH" || req.method === "DELETE")) {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }

      const rest = pathname.slice("/api/admin/submissions/".length);
      const parts = rest.split("/").filter(Boolean);
      const validTypes: SubmissionType[] = [
        "membership",
        "scholarship",
        "contact",
        "pledge",
        "sponsor",
      ];
      const subType = parts[0] as SubmissionType | undefined;
      const subId = parts[1];

      if (!subType || !subId || !validTypes.includes(subType)) {
        return jsonResponse({ ok: false, message: "Geçersiz başvuru yolu." }, 400);
      }

      if (req.method === "DELETE") {
        const deleted = await removeSubmissionById(subType, subId);
        if (!deleted) return jsonResponse({ ok: false, message: "Kayıt bulunamadı." }, 404);
        return jsonResponse({ ok: true, message: "Başvuru kaydı silindi." });
      }

      try {
        const body = (await req.json()) as {
          status?: "yeni" | "inceleniyor" | "onaylandi" | "reddedildi";
          adminNote?: string;
        };
        const allowedStatuses = ["yeni", "inceleniyor", "onaylandi", "reddedildi"] as const;
        if (!body.status || !allowedStatuses.includes(body.status)) {
          return jsonResponse({ ok: false, message: "Geçersiz durum bilgisi." }, 400);
        }
        const updated = await updateSubmissionStatus(subType, subId, body.status, body.adminNote);
        if (!updated) return jsonResponse({ ok: false, message: "Kayıt bulunamadı." }, 404);
        return jsonResponse({
          ok: true,
          record: updated,
          message: "Başvuru durumu güncellendi.",
        });
      } catch {
        return jsonResponse({ ok: false, message: "Durum güncellenemedi." }, 400);
      }
    }

    if (pathname === "/api/admin/members" && req.method === "POST") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }
      try {
        const body = (await req.json()) as {
          fullName?: string;
          phone?: string;
          village?: string;
          city?: string;
          email?: string;
          rolePreference?: string;
          note?: string;
        };
        const fullName = String(body.fullName || "").trim();
        const phone = String(body.phone || "").trim();
        const village = String(body.village || "Yağmurlu Büyükoba").trim();
        const city = String(body.city || "Kırşehir").trim();
        const email = String(body.email || "").trim();
        const rolePreference = String(body.rolePreference || "Asil Üye").trim();
        const note = String(body.note || "").trim();

        if (fullName.length < 3 || phone.length < 7) {
          return jsonResponse(
            { ok: false, message: "Üye adı soyadı ve telefon numarası zorunludur." },
            400
          );
        }

        const record = await registerMembership(
          {
            fullName,
            phone,
            village,
            city,
            email: email || undefined,
            rolePreference,
            note: note || undefined,
            addedByAdmin: true,
          },
          "onaylandi"
        );
        return jsonResponse(
          {
            ok: true,
            record,
            message: `${String(record.payload.fullName || fullName)} (${record.referenceCode}) mevcut üye listesine kalıcı olarak eklendi.`,
          },
          201
        );
      } catch (err) {
        if (err instanceof DuplicateMembershipError) {
          return jsonResponse(
            { ok: false, duplicate: true, message: err.message, existingMemberNo: err.existingMemberNo },
            409
          );
        }
        console.error("[ADMIN] Manuel üye ekleme hatası:", err);
        return jsonResponse({ ok: false, message: "Üye kaydedilemedi." }, 500);
      }
    }

    if (pathname === "/api/admin/settings" && req.method === "POST") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }
      try {
        const body = (await req.json()) as { whatsappPhone?: string; phoneDisplay?: string };
        const normalized = normalizeTurkishWhatsappPhone(String(body.whatsappPhone || ""));
        if (normalized.length < 10 || normalized.length > 15) {
          return jsonResponse(
            {
              ok: false,
              message: "Geçerli bir WhatsApp telefon numarası giriniz (örn: 0532 123 45 67).",
            },
            400
          );
        }
        const saved = await saveSiteSettings({
          whatsappPhone: normalized,
          phoneDisplay: body.phoneDisplay ? String(body.phoneDisplay).trim() : undefined,
        });
        return jsonResponse({
          ok: true,
          siteSettings: saved,
          message: "Dernek WhatsApp ve telefon hattı güncellendi ve yayına alındı.",
        });
      } catch (err) {
        console.error("[ADMIN] Ayar güncelleme hatası:", err);
        return jsonResponse({ ok: false, message: "Ayarlar kaydedilemedi." }, 500);
      }
    }

    if (pathname === "/api/admin/sponsors" && req.method === "POST") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }
      try {
        const fd = await req.formData();
        const name = String(fd.get("name") || "").trim();
        const sector = String(fd.get("sector") || "").trim();
        const city = String(fd.get("city") || "Kırşehir").trim();
        const tier = String(fd.get("tier") || "altin") as "platin" | "altin" | "rehber";
        const tagline = String(fd.get("tagline") || "").trim();
        const phone = String(fd.get("phone") || "").trim();
        const rawWebsite = String(fd.get("website") || "").trim();
        const website =
          rawWebsite && /^https?:\/\//i.test(rawWebsite)
            ? rawWebsite
            : rawWebsite
              ? `https://${rawWebsite}`
              : undefined;

        if (name.length < 2 || sector.length < 2) {
          return jsonResponse({ ok: false, message: "Firma adı ve sektör zorunludur." }, 400);
        }

        let logoUrl: string | undefined;
        const maybeLogo = fd.get("logo");
        if (maybeLogo && typeof maybeLogo !== "string" && maybeLogo.size > 0) {
          const ext = ALLOWED_IMAGE_MIME[maybeLogo.type];
          if (!ext) {
            return jsonResponse({ ok: false, message: "Logo JPG, PNG veya WEBP olmalıdır." }, 400);
          }
          if (maybeLogo.size > MAX_IMAGE_BYTES) {
            return jsonResponse({ ok: false, message: "Logo boyutu en fazla 6 MB olabilir." }, 400);
          }
          logoUrl = await uploadCmsMedia(
            "sponsors",
            Buffer.from(await maybeLogo.arrayBuffer()),
            maybeLogo.type,
            ext
          );
        }

        const words = name.split(/\s+/).filter(Boolean);
        const shortMark =
          words.length >= 2
            ? (words[0][0] + words[1][0]).toUpperCase()
            : name.slice(0, 3).toUpperCase();

        const created = await addCmsSponsor({
          name,
          shortMark,
          sector,
          city,
          tier: ["platin", "altin", "rehber"].includes(tier) ? tier : "altin",
          tagline: tagline || `${sector} alanında derneğimizin değerli destekçisi.`,
          accentFrom: "#090D18",
          accentTo: "#1E3A5F",
          phone: phone || undefined,
          website,
          logoDark: logoUrl,
          logoLight: logoUrl,
        });

        return jsonResponse(
          { ok: true, sponsor: created, message: "Yeni sponsor eklendi ve sitede yayına alındı." },
          201
        );
      } catch (err) {
        console.error("[ADMIN] Sponsor ekleme hatası:", err);
        return jsonResponse({ ok: false, message: "Sponsor eklenemedi." }, 500);
      }
    }

    if (pathname.startsWith("/api/admin/sponsors/") && req.method === "PATCH") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }
      const id = decodeURIComponent(pathname.slice("/api/admin/sponsors/".length)).trim();
      try {
        const body = (await req.json()) as { tier?: "platin" | "altin" | "rehber" };
        const tier = body.tier;
        if (!tier || !["platin", "altin", "rehber"].includes(tier)) {
          return jsonResponse({ ok: false, message: "Geçersiz vitrin alanı." }, 400);
        }
        const updated = await updateCmsSponsorTier(id, tier);
        if (!updated) return jsonResponse({ ok: false, message: "Sponsor bulunamadı." }, 404);
        return jsonResponse({
          ok: true,
          sponsor: updated,
          message:
            tier === "platin"
              ? `${updated.name} Öne Çıkan Sponsor Vitrini'ne eklendi.`
              : `${updated.name} vitrinden çıkarıldı (kayar şerit & rehberde kalır).`,
        });
      } catch {
        return jsonResponse({ ok: false, message: "Sponsor güncellenemedi." }, 400);
      }
    }

    if (pathname.startsWith("/api/admin/sponsors/") && req.method === "DELETE") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }
      const id = decodeURIComponent(pathname.slice("/api/admin/sponsors/".length)).trim();
      const deleted = await deleteCmsSponsor(id);
      if (!deleted) return jsonResponse({ ok: false, message: "Sponsor bulunamadı." }, 404);
      return jsonResponse({ ok: true, message: "Sponsor kaldırıldı." });
    }

    if (pathname === "/api/admin/announcements" && req.method === "POST") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }
      try {
        const fd = await req.formData();
        const category = String(fd.get("category") || "Duyuru") as
          | "Etkinlik"
          | "Burs"
          | "Duyuru"
          | "Taziye";
        const title = String(fd.get("title") || "").trim();
        const village = String(fd.get("village") || "Tüm Yağmurlu Köyleri").trim();
        const date = String(fd.get("date") || new Date().toISOString().slice(0, 10)).trim();
        const excerpt = String(fd.get("excerpt") || "").trim();
        const fullText = String(fd.get("content") || "").trim();

        if (title.length < 4 || excerpt.length < 10) {
          return jsonResponse(
            { ok: false, message: "Başlık ve kısa özet alanları zorunludur." },
            400
          );
        }

        let imageUrl: string | undefined;
        const maybeImg = fd.get("image");
        if (maybeImg && typeof maybeImg !== "string" && maybeImg.size > 0) {
          const ext = ALLOWED_IMAGE_MIME[maybeImg.type];
          if (!ext) {
            return jsonResponse({ ok: false, message: "Görsel JPG, PNG veya WEBP olmalıdır." }, 400);
          }
          if (maybeImg.size > MAX_IMAGE_BYTES) {
            return jsonResponse({ ok: false, message: "Görsel boyutu en fazla 6 MB olabilir." }, 400);
          }
          imageUrl = await uploadCmsMedia(
            "announcements",
            Buffer.from(await maybeImg.arrayBuffer()),
            maybeImg.type,
            ext
          );
        }

        const paragraphs = (fullText || excerpt)
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean);

        const created = await addCmsAnnouncement({
          category: ["Etkinlik", "Burs", "Duyuru", "Taziye"].includes(category)
            ? category
            : "Duyuru",
          title,
          village,
          date,
          excerpt,
          content: paragraphs,
          imageUrl,
          featured: true,
        });

        return jsonResponse(
          { ok: true, announcement: created, message: "Yeni duyuru yayına alındı." },
          201
        );
      } catch (err) {
        console.error("[ADMIN] Duyuru ekleme hatası:", err);
        return jsonResponse({ ok: false, message: "Duyuru eklenemedi." }, 500);
      }
    }

    if (pathname.startsWith("/api/admin/announcements/") && req.method === "DELETE") {
      const providedPin = req.headers.get("x-admin-pin") || "";
      if (providedPin !== ADMIN_PIN) {
        return jsonResponse({ ok: false, message: "Yetkisiz işlem." }, 401);
      }
      const id = decodeURIComponent(pathname.slice("/api/admin/announcements/".length)).trim();
      const deleted = await deleteCmsAnnouncement(id);
      if (!deleted) return jsonResponse({ ok: false, message: "Duyuru bulunamadı." }, 404);
      return jsonResponse({ ok: true, message: "Duyuru kaldırıldı." });
    }

    if (pathname === "/api/membership" && req.method === "POST") {
      try {
        const body = await req.json();
        const parsed = membershipSchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: "Lütfen form alanlarını kontrol ediniz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }
        const record = await registerMembership(parsed.data, "yeni");
        return jsonResponse(
          {
            ok: true,
            referenceCode: record.referenceCode,
            memberNo: record.referenceCode,
            fullName: String(record.payload.fullName || parsed.data.fullName),
            city: String(record.payload.city || parsed.data.city),
            createdAt: record.createdAt,
            message:
              "Üyelik ön başvurunuz başarıyla kaydedildi. Yönetim kurulumuz onay sonrası üyeliğinizi aktif hale getirecektir.",
          },
          201
        );
      } catch (err) {
        if (err instanceof DuplicateMembershipError) {
          return jsonResponse(
            {
              ok: false,
              duplicate: true,
              existingMemberNo: err.existingMemberNo,
              message: err.message,
            },
            409
          );
        }
        return jsonResponse({ ok: false, message: "Geçersiz istek formatı." }, 400);
      }
    }

    if (pathname === "/api/scholarship" && req.method === "POST") {
      try {
        const body = await req.json();
        const parsed = scholarshipSchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: "Lütfen burs başvuru alanlarını eksiksiz doldurunuz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }
        const record = await saveSubmission("scholarship", parsed.data);
        return jsonResponse(
          {
            ok: true,
            referenceCode: record.referenceCode,
            createdAt: record.createdAt,
            message:
              "Öğrenci burs başvurunuz Eğitim Komisyonumuza güvenle iletildi. Değerlendirme sonucu SMS ile paylaşılacaktır.",
          },
          201
        );
      } catch {
        return jsonResponse({ ok: false, message: "Geçersiz istek formatı." }, 400);
      }
    }

    if (pathname === "/api/contact" && req.method === "POST") {
      try {
        const body = await req.json();
        const parsed = contactSchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: "Lütfen tüm iletişim alanlarını kontrol ediniz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }
        const record = await saveSubmission("contact", parsed.data);
        return jsonResponse(
          {
            ok: true,
            referenceCode: record.referenceCode,
            message:
              "Mesajınız dernek sekreteryamıza ulaştı. En kısa sürede dönüş sağlanacaktır.",
          },
          201
        );
      } catch {
        return jsonResponse({ ok: false, message: "Geçersiz istek formatı." }, 400);
      }
    }

    if (pathname === "/api/donation-pledge" && req.method === "POST") {
      try {
        const body = await req.json();
        const parsed = pledgeSchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: "Lütfen destek taahhüt bilgilerini kontrol ediniz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }
        const record = await saveSubmission("pledge", parsed.data);
        return jsonResponse(
          {
            ok: true,
            referenceCode: record.referenceCode,
            bankInfo: BANK_INFO,
            liveStats: await getSubmissionStats(),
            message:
              "Dayanışma desteğiniz kaydedildi. Aşağıdaki resmi dernek IBAN bilgimizle transferinizi tamamlayabilirsiniz.",
          },
          201
        );
      } catch {
        return jsonResponse({ ok: false, message: "Geçersiz istek formatı." }, 400);
      }
    }

    if (pathname === "/api/sponsor-inquiry" && req.method === "POST") {
      try {
        const body = await req.json();
        const parsed = sponsorInquirySchema.safeParse(body);
        if (!parsed.success) {
          return jsonResponse(
            {
              ok: false,
              message: "Lütfen reklam ve sponsorluk başvuru alanlarını kontrol ediniz.",
              errors: parsed.error.flatten().fieldErrors,
            },
            400
          );
        }
        const record = await saveSubmission("sponsor", parsed.data);
        return jsonResponse(
          {
            ok: true,
            referenceCode: record.referenceCode,
            message:
              "Reklam ve sponsorluk talebiniz dernek yönetimimize iletildi. Görsel yerleşimi ve yayına alma süreci için aynı gün sizinle iletişime geçilecektir.",
          },
          201
        );
      } catch {
        return jsonResponse({ ok: false, message: "Geçersiz istek formatı." }, 400);
      }
    }

    // Serve Static Built Frontend (Production & Preview)
    if (pathname !== "/" && !pathname.startsWith("/api/")) {
      const staticFile = resolveStaticFile(pathname);
      if (staticFile) {
        const isHashedAsset = pathname.startsWith("/assets/");
        return new Response(Bun.file(staticFile), {
          headers: {
            "Content-Type": getMimeType(staticFile),
            "Cache-Control": isHashedAsset
              ? "public, max-age=31536000, immutable"
              : "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }

    // Clean URL SPA Fallback (serves dist/index.html for /, /kurumsal, /koylerimiz, etc.)
    const indexHtml = path.join(DIST_DIR, "index.html");
    if (fs.existsSync(indexHtml)) {
      return new Response(Bun.file(indexHtml), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-cache",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
        },
      });
    }

    return jsonResponse(
      {
        service: "Yağmurlu Köyleri Yardımlaşma ve Dayanışma Derneği API",
        status: "running",
        hint: "Development frontend Vite üzerinden çalışmaktadır (http://localhost:5173).",
      },
      200
    );
  },
});

const storageInfo = getStorageInfo();
console.log(
  `💧 Yağmurlu Köyleri Derneği Bun Sunucusu aktif -> http://localhost:${server.port} | Veri Katmanı: ${storageInfo.mode} (${storageInfo.bucket ? `${storageInfo.bucket}/${storageInfo.prefix}` : storageInfo.prefix})`
);

// Automatic Zero-Bloat GCS Cleanup: run 10s after boot + every 6 hours
const runScheduledCleanup = async () => {
  try {
    const report = await cleanupExpiredSpecialDays();
    if (report.removedPosts > 0 || report.removedImages > 0 || report.removedOrphans > 0) {
      console.log(
        `🧹 [GCS Temizlik] ${report.removedPosts} süresi dolan ilan, ${report.removedImages} ilan görseli ve ${report.removedOrphans} sahipsiz görsel buluttan silindi.`
      );
    }
  } catch (err) {
    console.error("[GCS Temizlik] Zamanlı görev hatası:", err);
  }
};

setTimeout(() => void runScheduledCleanup(), 10_000);
setInterval(() => void runScheduledCleanup(), 6 * 60 * 60 * 1000);
