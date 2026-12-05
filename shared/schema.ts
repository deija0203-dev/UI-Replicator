
import { pgTable, text, serial, integer, boolean, timestamp, date, pgEnum, primaryKey } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === ENUMS ===
export const transactionStatusEnum = pgEnum("transaction_status", ["DRAFT", "DITERBITKAN", "DIBAYAR", "VOID"]);
export const invoiceStatusEnum = pgEnum("invoice_status", ["DRAFT", "TERBIT", "LUNAS", "BATAL"]);
export const selisihTypeEnum = pgEnum("selisih_type", ["KURANG_BAYAR", "LEBIH_BAYAR", "LUNAS"]);
export const vehicleTypeEnum = pgEnum("vehicle_type", ["MOTOR", "MOBIL"]);
export const paymentMethodEnum = pgEnum("payment_method", ["TRANSFER", "CASH"]);
export const userRoleEnum = pgEnum("user_role", ["ADMIN", "USER"]);

// === TABLES ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  nama: text("nama").notNull(),
  role: userRoleEnum("role").default("USER").notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  namaNasabah: text("nama_nasabah").notNull(),
  namaSTNK: text("nama_stnk").notNull(),
  alamat: text("alamat").notNull(),
  noRekening: text("no_rekening").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  namaProses: text("nama_proses").notNull(),
  hargaDefault: integer("harga_default").default(0),
  keterangan: text("keterangan"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  noKwitansi: text("no_kwitansi").unique(),
  jenisKwitansi: text("jenis_kwitansi").notNull(),
  status: transactionStatusEnum("status").default("DRAFT"),
  tempatPembuatan: text("tempat_pembuatan").notNull(),
  tanggalKwitansi: timestamp("tanggal_kwitansi").defaultNow(),
  metode: paymentMethodEnum("metode").default("TRANSFER"),
  
  // Payment tracking (for bulk payment)
  tanggalDibayar: timestamp("tanggal_dibayar"),
  dpAmount: integer("dp_amount").default(0),
  
  // Relations
  clientId: integer("client_id").references(() => clients.id),
  serviceId: integer("service_id").references(() => services.id),

  // Snapshot Data
  snapshotNamaNasabah: text("snapshot_nama_nasabah"),

  // Vehicle & Contract Data
  noKontrak: text("no_kontrak").notNull(),
  noPolisi: text("no_polisi").notNull(),
  jenisKendaraan: vehicleTypeEnum("jenis_kendaraan").default("MOTOR"),
  merkTahun: text("merk_tahun").notNull(),
  noBPKB: text("no_bpkb").notNull(),
  noMesin: text("no_mesin").notNull(),
  noRangka: text("no_rangka").notNull(),

  // Process Data
  spgCroWp: text("spg_cro_wp"),
  keterangan: text("keterangan"),

  // Cost Estimation
  bbnkb: integer("bbnkb").default(0),
  pkbPokok: integer("pkb_pokok").default(0),
  pkbDenda: integer("pkb_denda").default(0),
  swdklljPokok: integer("swdkllj_pokok").default(0),
  swdklljDenda: integer("swdkllj_denda").default(0),
  admSTNK: integer("adm_stnk").default(0),
  admTNKB: integer("adm_tnkb").default(0),
  pnbpNopolPilihan: integer("pnbp_nopol_pilihan").default(0),
  pajakTerlambatTahun: integer("pajak_terlambat_tahun").default(0),
  pajakTerlambatNominal: integer("pajak_terlambat_nominal").default(0),
  biayaProses: integer("biaya_proses").default(0),
  biayaJasa: integer("biaya_jasa").default(0),
  biayaLainnya: integer("biaya_lainnya").default(0),
  
  totalEstimasi: integer("total_estimasi").default(0),
  pembulatan: integer("pembulatan").default(0),
  totalAkhir: integer("total_akhir").default(0),

  // Administration
  ttdPemohon: text("ttd_pemohon"),
  ttdBiroJasa: text("ttd_biro_jasa"),
  catatan: text("catatan"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Persistent counters: a receipt number remains reserved even if its transaction is deleted.
export const receiptSequences = pgTable(
  "receipt_sequences",
  {
    prefix: text("prefix").notNull(),
    year: integer("year").notNull(),
    startNumber: integer("start_number").notNull().default(0),
    lastNumber: integer("last_number").notNull().default(0),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.prefix, table.year] }),
  }),
);

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  noInvoice: text("no_invoice").unique(),
  transactionId: integer("transaction_id").references(() => transactions.id).unique(),
  
  // Invoice details
  totalInvoice: integer("total_invoice").default(0),
  pembayaran: integer("pembayaran").default(0),
  sisa: integer("sisa").default(0),
  status: invoiceStatusEnum("status").default("DRAFT"),
  tanggalInvoice: timestamp("tanggal_invoice").defaultNow(),
  
  // Estimasi dari transaksi (snapshot saat invoice dibuat)
  totalEstimasi: integer("total_estimasi").default(0),
  
  // Total realisasi (total aktual dari invoice)
  totalRealisasi: integer("total_realisasi").default(0),
  
  // Selisih = totalRealisasi - totalEstimasi
  selisih: integer("selisih").default(0),
  selisihType: selisihTypeEnum("selisih_type").default("LUNAS"),
  
  // Cost breakdown (matching TANDA TERIMA format)
  bpkbActual: integer("bpkb_actual").default(0),
  pkbActual: integer("pkb_actual").default(0),
  swdkljActual: integer("swdklj_actual").default(0),
  dendaActual: integer("denda_actual").default(0),
  admSTNKActual: integer("adm_stnk_actual").default(0),
  admTNKBActual: integer("adm_tnkb_actual").default(0),
  pnbpNopolPilihanActual: integer("pnbp_nopol_pilihan_actual").default(0),
  pajakTerlambatActual: integer("pajak_terlambat_actual").default(0),
  biayaProsesActual: integer("biaya_proses_actual").default(0),
  biayaLainnyaActual: integer("biaya_lainnya_actual").default(0),
  kertasGesek: integer("kertas_gesek").default(0),
  legalitirCF: integer("legalitir_cf").default(0),
  jasaBCC: integer("jasa_bcc").default(0),
  
  // Document options
  dokumenKTP: text("dokumen_ktp"), // "ASLI" or "FC"
  dokumenBPKB: text("dokumen_bpkb"), // "ASLI" or "FC"
  dokumenSTNK: text("dokumen_stnk"), // "ASLI" or "FC"
  
  // Settlement tracking
  selisihSelesai: boolean("selisih_selesai").default(false),
  tanggalSelisaiSelesai: timestamp("tanggal_selisih_selesai"),
  keteranganSelisih: text("keterangan_selisih"),
  
  // Legacy fields for backward compatibility
  biayaJasaActual: integer("biaya_jasa_actual").default(0),
  pajakActual: integer("pajak_actual").default(0),
  tunggakanActual: integer("tunggakan_actual").default(0),
  biayaTambahanActual: integer("biaya_tambahan_actual").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// === RELATIONS ===

export const clientsRelations = relations(clients, ({ many }) => ({
  transactions: many(transactions),
}));

export const servicesRelations = relations(services, ({ many }) => ({
  transactions: many(transactions),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  client: one(clients, {
    fields: [transactions.clientId],
    references: [clients.id],
  }),
  service: one(services, {
    fields: [transactions.serviceId],
    references: [services.id],
  }),
  invoice: one(invoices, {
    fields: [transactions.id],
    references: [invoices.transactionId],
  }),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  transaction: one(transactions, {
    fields: [invoices.transactionId],
    references: [transactions.id],
  }),
}));

// === ZOD SCHEMAS ===

export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true, updatedAt: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, noKwitansi: true, createdAt: true, updatedAt: true });
export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, noInvoice: true, createdAt: true, updatedAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, passwordHash: true, createdAt: true, updatedAt: true });

// Types
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type SafeUser = Omit<User, "passwordHash">;

// Derived Types
export type TransactionWithRelations = Transaction & { client: Client; service: Service; invoice?: Invoice };
export type InvoiceWithRelations = Invoice & { transaction: TransactionWithRelations };
