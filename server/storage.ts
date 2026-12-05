
import { db } from "./db";
import {
  clients, services, transactions, receiptSequences, invoices, users,
  type InsertClient, type InsertService, type InsertTransaction, type InsertInvoice, type InsertUser,
  type Client, type Service, type Transaction, type Invoice, type User, type SafeUser,
  type TransactionWithRelations
} from "@shared/schema";
import { eq, desc, sql, and, gte, lte, inArray, or } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // Clients
  getClients(): Promise<Client[]>;
  getClient(id: number): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: number, client: Partial<InsertClient>): Promise<Client>;
  deleteClient(id: number): Promise<void>;

  // Services
  getServices(): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: number): Promise<void>;

  // Transactions
  getTransactions(filter?: { status?: string; search?: string }): Promise<TransactionWithRelations[]>;
  getTransaction(id: number): Promise<TransactionWithRelations | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: number, transaction: Partial<InsertTransaction>): Promise<Transaction>;
  deleteTransaction(id: number): Promise<void>;
  bulkUpdatePayment(ids: number[], data: { tanggalDibayar?: Date; metode?: string; dpAmount?: number }): Promise<void>;
  bulkUpdateStatus(ids: number[], status: string): Promise<void>;

  // Invoices
  getInvoices(): Promise<any[]>;
  getInvoice(id: number): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoiceByTransactionId(transactionId: number): Promise<Invoice | undefined>;
  getEligibleTransactionsForInvoice(): Promise<TransactionWithRelations[]>;
  
  // Reporting & Dashboard
  getDashboardStats(): Promise<any>;
  getTransactionsByMonth(month: number, year: number): Promise<TransactionWithRelations[]>;
  getOperationalReport(month: number, year: number): Promise<TransactionWithRelations[]>;

  // Users
  getUsers(): Promise<SafeUser[]>;
  getUser(id: number): Promise<SafeUser | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser & { password: string }): Promise<SafeUser>;
  updateUser(id: number, user: Partial<InsertUser> & { password?: string }): Promise<SafeUser>;
  deleteUser(id: number): Promise<void>;
  validatePassword(user: User, password: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Helper: Convert text to Title Case (first letter uppercase, rest lowercase for each word)
  private toTitleCase(text: string | null | undefined): string | null {
    if (!text) return text as null;
    return text
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  // Helper: Normalize client fields
  private normalizeClient(client: InsertClient): InsertClient {
    return {
      ...client,
      namaNasabah: this.toTitleCase(client.namaNasabah) || client.namaNasabah,
      namaSTNK: this.toTitleCase(client.namaSTNK) || client.namaSTNK,
      alamat: this.toTitleCase(client.alamat) || client.alamat,
    };
  }

  // Helper: Normalize service fields
  private normalizeService(service: InsertService): InsertService {
    return {
      ...service,
      namaProses: this.toTitleCase(service.namaProses) || service.namaProses,
      keterangan: this.toTitleCase(service.keterangan),
    };
  }

  // Helper: Normalize transaction fields (except noKwitansi)
  private normalizeTransaction(tx: InsertTransaction): InsertTransaction {
    return {
      ...tx,
      tempatPembuatan: this.toTitleCase(tx.tempatPembuatan) ?? tx.tempatPembuatan,
      snapshotNamaNasabah: this.toTitleCase(tx.snapshotNamaNasabah) ?? tx.snapshotNamaNasabah,
      noPolisi: tx.noPolisi?.toUpperCase() ?? tx.noPolisi,
      merkTahun: this.toTitleCase(tx.merkTahun) ?? tx.merkTahun,
      spgCroWp: this.toTitleCase(tx.spgCroWp),
      keterangan: this.toTitleCase(tx.keterangan),
    };
  }

  // Clients
  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }
  async getClient(id: number): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }
  async createClient(client: InsertClient): Promise<Client> {
    const normalized = this.normalizeClient(client);
    const [newClient] = await db.insert(clients).values(normalized).returning();
    return newClient;
  }
  async updateClient(id: number, client: Partial<InsertClient>): Promise<Client> {
    const normalized = this.normalizeClient(client as InsertClient);
    const [updated] = await db.update(clients).set(normalized).where(eq(clients.id, id)).returning();
    return updated;
  }
  async deleteClient(id: number): Promise<void> {
    await db.delete(clients).where(eq(clients.id, id));
  }

  // Services
  async getServices(): Promise<Service[]> {
    return await db.select().from(services).orderBy(desc(services.createdAt));
  }
  async getService(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }
  async createService(service: InsertService): Promise<Service> {
    const normalized = this.normalizeService(service);
    const [newService] = await db.insert(services).values(normalized).returning();
    return newService;
  }
  async updateService(id: number, service: Partial<InsertService>): Promise<Service> {
    const normalized = this.normalizeService(service as InsertService);
    const [updated] = await db.update(services).set(normalized).where(eq(services.id, id)).returning();
    return updated;
  }
  async deleteService(id: number): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  // Transactions
  async getTransactions(filter?: { status?: string; search?: string }): Promise<TransactionWithRelations[]> {
    const results = await db.query.transactions.findMany({
      with: {
        client: true,
        service: true,
        invoice: true,
      },
      orderBy: desc(transactions.createdAt),
    });
    return results as TransactionWithRelations[];
  }

  async getTransaction(id: number): Promise<TransactionWithRelations | undefined> {
    const result = await db.query.transactions.findFirst({
      where: eq(transactions.id, id),
      with: {
        client: true,
        service: true,
        invoice: true,
      }
    });
    return result as TransactionWithRelations | undefined;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const prefix = transaction.jenisKwitansi || "ADR";
    const year = new Date().getFullYear();
    const lockKey = `receipt-sequence-${prefix}-${year}`;
    const normalized = this.normalizeTransaction(transaction);

    return await db.transaction(async (tx) => {
      // Mengunci proses agar dua transaksi bersamaan tidak mendapat nomor sama.
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext(${lockKey})::bigint)`,
      );

      // Ambil konfigurasi batas awal dan counter.
      const [sequence] = await tx
        .select({
          startNumber: receiptSequences.startNumber,
          lastNumber: receiptSequences.lastNumber,
        })
        .from(receiptSequences)
        .where(
          and(
            eq(receiptSequences.prefix, prefix),
            eq(receiptSequences.year, year),
          ),
        );

      const startNumber = sequence?.startNumber ?? 0;

      // Nomor yang boleh digunakan dimulai setelah batas awal.
      const firstNumber = startNumber + 1;

      // Ambil nomor kwitansi yang masih aktif.
      const existingTransactions = await tx
        .select({ noKwitansi: transactions.noKwitansi })
        .from(transactions)
        .where(
          sql`${transactions.noKwitansi} LIKE ${`${prefix}-${year}-%`}`,
        );

      const usedNumbers = new Set<number>();

      for (const item of existingTransactions) {
        const match = item.noKwitansi?.match(/-(\d+)$/);
        if (!match) continue;

        const number = Number(match[1]);

        if (
          Number.isSafeInteger(number) &&
          number >= firstNumber
        ) {
          usedNumbers.add(number);
        }
      }

      // Cari nomor kosong terkecil sejak batas awal.
      let nextNumber = firstNumber;

      while (usedNumbers.has(nextNumber)) {
        nextNumber++;
      }

      if (!Number.isSafeInteger(nextNumber)) {
        throw new Error("Nomor kwitansi sudah mencapai batas maksimum");
      }

      // Perbarui counter tanpa menurunkan angka tertinggi yang tercatat.
      const highestUsedNumber = Math.max(
        startNumber,
        ...Array.from(usedNumbers),
      );

      const lastNumber = Math.max(
        sequence?.lastNumber ?? 0,
        highestUsedNumber,
        nextNumber,
      );

      if (sequence) {
        await tx
          .update(receiptSequences)
          .set({ lastNumber })
          .where(
            and(
              eq(receiptSequences.prefix, prefix),
              eq(receiptSequences.year, year),
            ),
          );
      } else {
        await tx.insert(receiptSequences).values({
          prefix,
          year,
          startNumber,
          lastNumber,
        });
      }

      const noKwitansi = `${prefix}-${year}-${nextNumber
        .toString()
        .padStart(4, "0")}`;

      // Simpan transaksi dengan nomor yang sudah dialokasikan.
      const [newTx] = await tx
        .insert(transactions)
        .values({
          ...normalized,
          noKwitansi,
        })
        .returning();

      return newTx;
    });
  }



  async updateTransaction(id: number, transaction: Partial<InsertTransaction>): Promise<Transaction> {
    const normalized = this.normalizeTransaction(transaction as InsertTransaction);
    const [updated] = await db.update(transactions).set({ ...normalized, updatedAt: new Date() }).where(eq(transactions.id, id)).returning();
    return updated;
  }

  async deleteTransaction(id: number): Promise<void> {
    // Check if transaction has an associated invoice
    const existingInvoice = await db.query.invoices.findFirst({
      where: eq(invoices.transactionId, id),
    });
    
    if (existingInvoice) {
      throw new Error("Transaksi tidak bisa dihapus karena sudah memiliki invoice");
    }
    
    await db.delete(transactions).where(eq(transactions.id, id));
  }

  async bulkUpdatePayment(ids: number[], data: { tanggalDibayar?: Date; metode?: string; dpAmount?: number }): Promise<void> {
    await db.update(transactions)
      .set({ 
        status: "DIBAYAR",
        tanggalDibayar: data.tanggalDibayar,
        metode: data.metode as any,
        dpAmount: data.dpAmount,
        updatedAt: new Date(),
      })
      .where(inArray(transactions.id, ids));
  }

  async bulkUpdateStatus(ids: number[], status: any): Promise<void> {
    await db.update(transactions)
      .set({ 
        status,
        updatedAt: new Date(),
      })
      .where(inArray(transactions.id, ids));
  }

  // Invoices
  async getInvoices(): Promise<any[]> {
    return await db.query.invoices.findMany({
      orderBy: [desc(invoices.createdAt)],
      with: {
        transaction: {
          with: {
            client: true,
            service: true,
          }
        }
      }
    });
  }

  async getInvoice(id: number): Promise<Invoice | undefined> {
    return await db.query.invoices.findFirst({
      where: eq(invoices.id, id),
      with: {
        transaction: {
          with: {
            client: true,
            service: true,
          }
        }
      }
    });
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const year = new Date().getFullYear();
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(invoices);
    const count = Number(countResult[0].count) + 1;
    const noInvoice = `INV-${year}-${count.toString().padStart(4, '0')}`;

    const [newInvoice] = await db.insert(invoices).values({
      ...invoice,
      noInvoice
    }).returning();
    return newInvoice;
  }
  
  async getInvoiceByTransactionId(transactionId: number): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.transactionId, transactionId));
    return invoice;
  }

  async updateInvoice(id: number, data: Partial<InsertInvoice>): Promise<Invoice> {
    const [updated] = await db.update(invoices).set({ ...data, updatedAt: new Date() }).where(eq(invoices.id, id)).returning();
    return updated;
  }

  async getEligibleTransactionsForInvoice(): Promise<TransactionWithRelations[]> {
    // Get transactions with DITERBITKAN or DIBAYAR status that don't have an invoice
    const allTx = await db.query.transactions.findMany({
      where: or(
        eq(transactions.status, "DITERBITKAN"),
        eq(transactions.status, "DIBAYAR")
      ),
      with: {
        client: true,
        service: true,
        invoice: true,
      }
    });
    
    return allTx.filter(tx => !tx.invoice) as TransactionWithRelations[];
  }

  // Dashboard Stats
  async getDashboardStats(): Promise<any> {
    const allTransactions = await db.query.transactions.findMany({
      with: { client: true, service: true }
    });
    const allInvoices = await db.select().from(invoices);

    const totalTransaksi = allTransactions.length;
    const belumDibayar = allTransactions.filter(t => t.status !== 'DIBAYAR' && t.status !== 'VOID').length;
    const sudahDibayar = allTransactions.filter(t => t.status === 'DIBAYAR').length;
    const invoiceTerbit = allInvoices.length;
    const totalOmzet = allTransactions.reduce((sum, t) => sum + (t.totalAkhir || 0), 0);
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const currentYear = new Date().getFullYear();
    const transaksiPerBulan = monthNames.map((month, index) => {
      const count = allTransactions.filter(t => {
        if (!t.tanggalKwitansi) return false;
        const txDate = new Date(t.tanggalKwitansi);
        return txDate.getFullYear() === currentYear && txDate.getMonth() === index;
      }).length;
      return { month, count };
    });
    
    const serviceCountMap = new Map<string, number>();
    allTransactions.forEach(t => {
      const serviceName = t.service?.namaProses || 'Lainnya';
      serviceCountMap.set(serviceName, (serviceCountMap.get(serviceName) || 0) + 1);
    });
    const pieJenisProses = Array.from(serviceCountMap.entries()).map(([namaProses, count]) => ({
      namaProses,
      count
    }));

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const transaksiLama = allTransactions.filter(t => {
      if (!t.tanggalKwitansi) return false;
      const txDate = new Date(t.tanggalKwitansi);
      return t.status !== 'DIBAYAR' && t.status !== 'VOID' && txDate < sevenDaysAgo;
    });

    return {
      cards: { totalTransaksi, belumDibayar, sudahDibayar, invoiceTerbit, totalOmzet },
      transaksiPerBulan,
      pieJenisProses,
      transaksiLama
    };
  }

  async getTransactionsByMonth(month: number, year: number): Promise<TransactionWithRelations[]> {
    const results = await db.query.transactions.findMany({
      with: { client: true, service: true, invoice: true }
    });
    return results as TransactionWithRelations[];
  }

  async getOperationalReport(month: number, year: number): Promise<TransactionWithRelations[]> {
    const results = await db.query.transactions.findMany({
      with: { client: true, service: true, invoice: true }
    });
    return results as TransactionWithRelations[];
  }

  // Users
  private toSafeUser(user: User): SafeUser {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async getUsers(): Promise<SafeUser[]> {
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    return allUsers.map(u => this.toSafeUser(u));
  }

  async getUser(id: number): Promise<SafeUser | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user ? this.toSafeUser(user) : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: InsertUser & { password: string }): Promise<SafeUser> {
    const { password, ...rest } = userData;
    const passwordHash = await bcrypt.hash(password, 10);
    const [newUser] = await db.insert(users).values({ ...rest, passwordHash }).returning();
    return this.toSafeUser(newUser);
  }

  async updateUser(id: number, userData: Partial<InsertUser> & { password?: string }): Promise<SafeUser> {
    const { password, ...rest } = userData;
    const updateData: any = { ...rest };
    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }
    const [updated] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    return this.toSafeUser(updated);
  }

  async deleteUser(id: number): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }
}

export const storage = new DatabaseStorage();
