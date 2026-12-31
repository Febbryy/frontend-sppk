
===== \src\schema\alternatif.schema.ts =====
import { z } from "zod";
import { paginationSchema } from "../utils/pagination";

const jenis = z.enum(["ALAT", "BAHAN"], "Jenis harus ALAT atau BAHAN");
const status = z.enum(["MENUNGGU", "DISETUJUI", "DITOLAK"], "Status harus MENUNGGU, DISETUJUI, atau DITOLAK");

const teks = (nama: string) => z.string(`${nama} wajib diisi`).trim().min(1, `${nama} wajib diisi`);
const bulat = (nama: string, min: number) =>
  z.number(`${nama} harus berupa angka`).int(`${nama} harus bilangan bulat`).min(min, `${nama} minimal ${min}`);
const harga = z
  .number("hargaSatuan harus berupa angka")
  .min(0, "hargaSatuan tidak boleh negatif")
  .max(999_999_999_999, "hargaSatuan terlalu besar");

const dataAlternatif = z.object({
  namaBarang: teks("namaBarang"),
  jenis,
  spesifikasi: z.string().trim().nullable().optional(),
  jumlah: bulat("jumlah", 1),
  satuan: teks("satuan"),
  hargaSatuan: harga,
  jumlahPengguna: bulat("jumlahPengguna", 0),
  alasan: teks("alasan"),
});

export const buatAlternatifSchema = dataAlternatif.extend({
  periodeId: bulat("periodeId", 1),
  pengusulId: bulat("pengusulId", 1).optional(),
});

export const ubahAlternatifSchema = dataAlternatif
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Minimal satu field harus diubah");

export const daftarAlternatifQuery = paginationSchema.extend({
  periodeId: z.coerce.number().int().min(1).optional(),
  status: status.optional(),
  jenis: jenis.optional(),
  q: z.string().trim().min(1).optional(),
});

export const verifikasiSchema = z
  .object({
    status: z.enum(["DISETUJUI", "DITOLAK"], "Status harus DISETUJUI atau DITOLAK"),
    catatan: z.string().trim().optional(),
  })
  .refine((v) => v.status !== "DITOLAK" || (v.catatan !== undefined && v.catatan.length > 0), {
    path: ["catatan"],
    message: "Catatan wajib diisi bila pengajuan ditolak",
  });

export const simpanPenilaianSchema = z.object({
  penilaian: z
    .array(
      z.object({
        kriteriaId: bulat("kriteriaId", 1),
        subkriteriaId: bulat("subkriteriaId", 1),
        catatan: z.string().trim().nullable().optional(),
      }),
      "penilaian harus berupa daftar",
    )
    .min(1, "Minimal satu penilaian")
    .refine((arr) => new Set(arr.map((x) => x.kriteriaId)).size === arr.length, "kriteriaId tidak boleh ganda"),
});

export type BuatAlternatifInput = z.infer<typeof buatAlternatifSchema>;
export type UbahAlternatifInput = z.infer<typeof ubahAlternatifSchema>;
export type DaftarAlternatifQuery = z.infer<typeof daftarAlternatifQuery>;
export type VerifikasiInput = z.infer<typeof verifikasiSchema>;
export type SimpanPenilaianInput = z.infer<typeof simpanPenilaianSchema>;

===== \src\schema\auth.schema.ts =====
import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Format email salah"),
  password: z.string("Password wajib diisi").min(1, "Password wajib diisi"),
});

export const ubahPasswordSchema = z.object({
  passwordLama: z.string("Password lama wajib diisi").min(1, "Password lama wajib diisi"),
  passwordBaru: z.string("Password baru wajib diisi").min(8, "Password baru minimal 8 karakter"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type UbahPasswordInput = z.infer<typeof ubahPasswordSchema>;

===== \src\schema\kriteria.schema.ts =====
import { z } from "zod";

const atribut = z.enum(["BENEFIT", "COST"], "Atribut harus BENEFIT atau COST");
const sumberNilai = z.enum(["PILIHAN", "BIAYA", "PENGGUNA"], "sumberNilai harus PILIHAN, BIAYA, atau PENGGUNA");

// Bobot 0â€“1 dengan maksimal 4 angka di belakang koma.
const bobot = z
  .number("Bobot harus berupa angka")
  .min(0, "Bobot minimal 0")
  .max(1, "Bobot maksimal 1")
  .refine((v) => Math.abs(v * 10000 - Math.round(v * 10000)) < 1e-6, "Bobot maksimal 4 angka di belakang koma");

export const buatKriteriaSchema = z.object({
  kode: z
    .string("Kode wajib diisi")
    .trim()
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(/^[A-Z][A-Z0-9]{0,9}$/, "Kode berupa huruf/angka, diawali huruf, maksimal 10 karakter (mis. C7)")),
  nama: z.string("Nama wajib diisi").trim().min(1, "Nama wajib diisi"),
  atribut,
  sumberNilai: sumberNilai.default("PILIHAN"),
  bobot: bobot.default(0),
  urutan: z.number().int().min(1).optional(),
});

export const ubahKriteriaSchema = z
  .object({
    nama: z.string().trim().min(1, "Nama tidak boleh kosong"),
    atribut,
    sumberNilai,
    urutan: z.number().int().min(1, "Urutan minimal 1"),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Minimal satu field harus diubah");

export const ubahBobotSchema = z
  .array(
    z.object({
      id: z.number("id harus berupa angka").int().min(1),
      bobot,
    }),
    "Body harus berupa daftar { id, bobot }",
  )
  .min(1, "Daftar bobot tidak boleh kosong");

const batas = z.number("Batas harus berupa angka").min(0, "Batas tidak boleh negatif").nullable();

export const buatSubkriteriaSchema = z.object({
  label: z.string("Label wajib diisi").trim().min(1, "Label wajib diisi"),
  skor: z.number("Skor harus berupa angka").int("Skor harus bilangan bulat").min(1, "Skor minimal 1").max(5, "Skor maksimal 5"),
  batasMin: batas.optional(),
  batasMax: batas.optional(),
  keterangan: z.string().trim().nullable().optional(),
});

export const ubahSubkriteriaSchema = buatSubkriteriaSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Minimal satu field harus diubah");

export type BuatKriteriaInput = z.infer<typeof buatKriteriaSchema>;
export type UbahKriteriaInput = z.infer<typeof ubahKriteriaSchema>;
export type UbahBobotInput = z.infer<typeof ubahBobotSchema>;
export type BuatSubkriteriaInput = z.infer<typeof buatSubkriteriaSchema>;
export type UbahSubkriteriaInput = z.infer<typeof ubahSubkriteriaSchema>;

===== \src\schema\periode.schema.ts =====
import { z } from "zod";
import { paginationSchema } from "../utils/pagination";

const tanggal = (nama: string) => z.iso.date(`${nama} harus berformat YYYY-MM-DD`);
const statusEnum = z.enum(["BUKA", "TUTUP"], "Status harus BUKA atau TUTUP");

export const buatPeriodeSchema = z
  .object({
    nama: z.string("Nama wajib diisi").trim().min(1, "Nama wajib diisi"),
    tanggalMulai: tanggal("tanggalMulai"),
    tanggalSelesai: tanggal("tanggalSelesai"),
    status: statusEnum.default("BUKA"),
  })
  .refine((v) => v.tanggalSelesai >= v.tanggalMulai, {
    path: ["tanggalSelesai"],
    message: "tanggalSelesai tidak boleh sebelum tanggalMulai",
  });

export const ubahPeriodeSchema = z
  .object({
    nama: z.string().trim().min(1, "Nama tidak boleh kosong"),
    tanggalMulai: tanggal("tanggalMulai"),
    tanggalSelesai: tanggal("tanggalSelesai"),
    status: statusEnum,
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Minimal satu field harus diubah");

export const daftarPeriodeQuery = paginationSchema.extend({
  status: statusEnum.optional(),
});

export type BuatPeriodeInput = z.infer<typeof buatPeriodeSchema>;
export type UbahPeriodeInput = z.infer<typeof ubahPeriodeSchema>;
export type DaftarPeriodeQuery = z.infer<typeof daftarPeriodeQuery>;

===== \src\schema\saw.schema.ts =====
import { z } from "zod";
import { paginationSchema } from "../utils/pagination";

const metode = z.enum(["SAW", "TOPSIS"], "metode harus SAW atau TOPSIS");

export const hitungSawSchema = z.object({
  periodeId: z.number("periodeId wajib diisi dan berupa angka").int("periodeId harus bilangan bulat").min(1, "periodeId minimal 1"),
  // Kosong = hitung TOPSIS dan SAW sekaligus.
  metode: metode.optional(),
});

export const metodeQuery = z.object({ metode: metode.optional() });

export const daftarEksekusiQuery = paginationSchema.extend({
  periodeId: z.coerce.number().int().min(1).optional(),
});

export type HitungSawInput = z.infer<typeof hitungSawSchema>;
export type MetodeQuery = z.infer<typeof metodeQuery>;
export type DaftarEksekusiQuery = z.infer<typeof daftarEksekusiQuery>;

===== \src\schema\user.schema.ts =====
import { z } from "zod";
import { paginationSchema } from "../utils/pagination";

const roleEnum = z.enum(["ADMIN", "KEPALA_LAB", "KAPRODI"], "Role harus ADMIN, KEPALA_LAB, atau KAPRODI");
const email = z.email("Format email salah").transform((v) => v.toLowerCase());
const password = z.string("Password wajib diisi").min(8, "Password minimal 8 karakter");

export const buatUserSchema = z.object({
  nama: z.string("Nama wajib diisi").trim().min(1, "Nama wajib diisi"),
  email,
  password,
  role: roleEnum,
});

export const ubahUserSchema = z
  .object({
    nama: z.string().trim().min(1, "Nama tidak boleh kosong"),
    email,
    role: roleEnum,
    aktif: z.boolean("aktif harus true atau false"),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Minimal satu field harus diubah");

export const resetPasswordSchema = z.object({ passwordBaru: password });

export const daftarUserQuery = paginationSchema.extend({
  role: roleEnum.optional(),
  aktif: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  q: z.string().trim().min(1).optional(),
});

export type BuatUserInput = z.infer<typeof buatUserSchema>;
export type UbahUserInput = z.infer<typeof ubahUserSchema>;
export type DaftarUserQuery = z.infer<typeof daftarUserQuery>;

===== \src\routes\alternatif.route.ts =====
import { Router } from "express";
import * as ctrl from "../controller/alternatif.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody, validateQuery } from "../middlewares/validate";
import {
  buatAlternatifSchema,
  daftarAlternatifQuery,
  simpanPenilaianSchema,
  ubahAlternatifSchema,
  verifikasiSchema,
} from "../schema/alternatif.schema";

const router = Router();
router.use(authenticate);

router.get("/", validateQuery(daftarAlternatifQuery), ctrl.daftar);
router.get("/:id", ctrl.detail);
router.post("/", authorize("ADMIN", "KEPALA_LAB"), validateBody(buatAlternatifSchema), ctrl.buat);
router.patch("/:id/verifikasi", authorize("KAPRODI"), validateBody(verifikasiSchema), ctrl.verifikasi);
router.patch("/:id", authorize("ADMIN", "KEPALA_LAB"), validateBody(ubahAlternatifSchema), ctrl.ubah);
router.delete("/:id", authorize("ADMIN", "KEPALA_LAB"), ctrl.hapus);

router.get("/:id/penilaian", ctrl.ambilPenilaian);
router.put("/:id/penilaian", authorize("ADMIN", "KEPALA_LAB"), validateBody(simpanPenilaianSchema), ctrl.simpanPenilaian);

export default router;

===== \src\routes\auth.route.ts =====
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as ctrl from "../controller/auth.controller";
import { authenticate } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";
import { loginSchema, ubahPasswordSchema } from "../schema/auth.schema";

const router = Router();

// Membaatasi percobaan login dengan maksimal 20 kali per 15 menit per alamat IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: { code: "TOO_MANY_REQUESTS", message: "Terlalu banyak percobaan login. Coba lagi beberapa menit lagi" },
    });
  },
});

router.post("/login", loginLimiter, validateBody(loginSchema), ctrl.login);
router.get("/me", authenticate, ctrl.me);
router.patch("/password", authenticate, validateBody(ubahPasswordSchema), ctrl.ubahPassword);

export default router;

===== \src\routes\index.ts =====
import { Router } from "express";
import { sendSuccess } from "../utils/response";
import authRoutes from "./auth.route";
import userRoutes from "./user.route";
import periodeRoutes from "./periode.route";
import { kriteriaRouter, subkriteriaRouter } from "./kriteria.route";
import alternatifRoutes from "./alternatif.route";
import sawRoutes from "./saw.route";
import laporanRoutes from "./laporan.route";

const router = Router();

router.get("/health", (_req, res) => {
  sendSuccess(res, { status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/periode", periodeRoutes);
router.use("/kriteria", kriteriaRouter);
router.use("/subkriteria", subkriteriaRouter);
router.use("/alternatif", alternatifRoutes);
router.use("/saw", sawRoutes);
router.use("/perhitungan", sawRoutes); 
router.use("/laporan", laporanRoutes);


export default router;

===== \src\routes\kriteria.route.ts =====
import { Router } from "express";
import * as ctrl from "../controller/kriteria.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";
import {
  buatKriteriaSchema,
  buatSubkriteriaSchema,
  ubahBobotSchema,
  ubahKriteriaSchema,
  ubahSubkriteriaSchema,
} from "../schema/kriteria.schema";

export const kriteriaRouter = Router();
kriteriaRouter.use(authenticate);

kriteriaRouter.get("/", ctrl.daftar);
// /bobot harus di atas /:id agar tidak dianggap sebagai id.
kriteriaRouter.put("/bobot", authorize("ADMIN"), validateBody(ubahBobotSchema), ctrl.ubahBobot);
kriteriaRouter.get("/:id", ctrl.detail);
kriteriaRouter.post("/", authorize("ADMIN"), validateBody(buatKriteriaSchema), ctrl.buat);
kriteriaRouter.patch("/:id", authorize("ADMIN"), validateBody(ubahKriteriaSchema), ctrl.ubah);
kriteriaRouter.delete("/:id", authorize("ADMIN"), ctrl.hapus);
kriteriaRouter.post(
  "/:kriteriaId/subkriteria",
  authorize("ADMIN"),
  validateBody(buatSubkriteriaSchema),
  ctrl.buatSub,
);

export const subkriteriaRouter = Router();
subkriteriaRouter.use(authenticate, authorize("ADMIN"));

subkriteriaRouter.patch("/:id", validateBody(ubahSubkriteriaSchema), ctrl.ubahSub);
subkriteriaRouter.delete("/:id", ctrl.hapusSub);

===== \src\routes\laporan.route.ts =====
import { Router } from "express";
import * as ctrl from "../controller/laporan.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateQuery } from "../middlewares/validate";
import { metodeQuery } from "../schema/saw.schema";

const router = Router();
router.use(authenticate);

router.get("/eksekusi/:id/pdf", authorize("ADMIN", "KEPALA_LAB", "KAPRODI"), validateQuery(metodeQuery), ctrl.pdf);

export default router;

===== \src\routes\periode.route.ts =====
import { Router } from "express";
import * as ctrl from "../controller/periode.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody, validateQuery } from "../middlewares/validate";
import { buatPeriodeSchema, daftarPeriodeQuery, ubahPeriodeSchema } from "../schema/periode.schema";

const router = Router();

router.use(authenticate);

router.get("/", validateQuery(daftarPeriodeQuery), ctrl.daftar);
router.get("/:id", ctrl.detail);
router.post("/", authorize("ADMIN"), validateBody(buatPeriodeSchema), ctrl.buat);
router.patch("/:id", authorize("ADMIN"), validateBody(ubahPeriodeSchema), ctrl.ubah);
router.delete("/:id", authorize("ADMIN"), ctrl.hapus);

export default router;

===== \src\routes\saw.route.ts =====
import { Router } from "express";
import * as ctrl from "../controller/saw.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody, validateQuery } from "../middlewares/validate";
import { daftarEksekusiQuery, hitungSawSchema, metodeQuery } from "../schema/saw.schema";

const router = Router();
router.use(authenticate);

const semuaPeran = authorize("ADMIN", "KEPALA_LAB", "KAPRODI");

router.post("/hitung", authorize("ADMIN", "KEPALA_LAB"), validateBody(hitungSawSchema), ctrl.hitung);
router.get("/eksekusi", semuaPeran, validateQuery(daftarEksekusiQuery), ctrl.daftar);
router.get("/eksekusi/:id", semuaPeran, ctrl.detail);
router.get("/eksekusi/:id/ranking", semuaPeran, validateQuery(metodeQuery), ctrl.ranking);
router.get("/eksekusi/:id/sensitivitas", semuaPeran, validateQuery(metodeQuery), ctrl.sensitivitas);
router.delete("/eksekusi/:id", authorize("ADMIN"), ctrl.hapus);

export default router;

===== \src\routes\user.route.ts =====
import { Router } from "express";
import * as ctrl from "../controller/user.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody, validateQuery } from "../middlewares/validate";
import {
  buatUserSchema,
  daftarUserQuery,
  resetPasswordSchema,
  ubahUserSchema,
} from "../schema/user.schema";

const router = Router();

// modul user khusus Admin.
router.use(authenticate, authorize("ADMIN"));

router.get("/", validateQuery(daftarUserQuery), ctrl.daftar);
router.post("/", validateBody(buatUserSchema), ctrl.buat);
router.get("/:id", ctrl.detail);
router.patch("/:id", validateBody(ubahUserSchema), ctrl.ubah);
router.patch("/:id/reset-password", validateBody(resetPasswordSchema), ctrl.resetPassword);

export default router;
