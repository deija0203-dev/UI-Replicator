
import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, bulkPaymentSchema, generateInvoiceSchema } from "@shared/routes";
import { z } from "zod";

// Auth middleware
function ensureAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.session.userId) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

function requireRole(role: "ADMIN" | "USER") {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.session.role === role || req.session.role === "ADMIN") {
      return next();
    }
    res.status(403).json({ message: "Forbidden" });
  };
}

// Validation schemas
const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const createUserSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
  nama: z.string().min(1),
  role: z.enum(["ADMIN", "USER"]).default("USER"),
  active: z.boolean().default(true),
});

const updateUserSchema = z.object({
  username: z.string().min(3).optional(),
  password: z.string().min(6).optional(),
  nama: z.string().min(1).optional(),
  role: z.enum(["ADMIN", "USER"]).optional(),
  active: z.boolean().optional(),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ========== AUTH ROUTES ==========
  
  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      const user = await storage.getUserByUsername(username);
      
      if (!user || !user.active) {
        return res.status(401).json({ message: "Username atau password salah" });
      }
      
      const isValid = await storage.validatePassword(user, password);
      if (!isValid) {
        return res.status(401).json({ message: "Username atau password salah" });
      }
      
      req.session.userId = user.id;
      req.session.role = user.role;
      
      const { passwordHash, ...safeUser } = user;
      res.json(safeUser);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out" });
    });
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: "User not found" });
    }
    
    res.json(user);
  });

  // ========== USER MANAGEMENT ROUTES (Admin only) ==========
  
  // Get all users
  app.get("/api/users", ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  // Get single user
  app.get("/api/users/:id", ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    const user = await storage.getUser(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    res.json(user);
  });

  // Create user
  app.post("/api/users", ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
    try {
      const input = createUserSchema.parse(req.body);
      
      // Check if username already exists
      const existing = await storage.getUserByUsername(input.username);
      if (existing) {
        return res.status(400).json({ message: "Username sudah digunakan" });
      }
      
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Update user
  app.put("/api/users/:id", ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
      
      const input = updateUserSchema.parse(req.body);
      
      // Check if username already exists (if changing)
      if (input.username) {
        const existing = await storage.getUserByUsername(input.username);
        if (existing && existing.id !== id) {
          return res.status(400).json({ message: "Username sudah digunakan" });
        }
      }
      
      const user = await storage.updateUser(id, input);
      res.json(user);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Delete user
  app.delete("/api/users/:id", ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    // Prevent deleting self
    if (req.session.userId === id) {
      return res.status(400).json({ message: "Tidak dapat menghapus akun sendiri" });
    }
    
    await storage.deleteUser(id);
    res.status(204).send();
  });

  // ========== SEED DEFAULT ADMIN ==========
  // Create default admin if no users exist
  const existingUsers = await storage.getUsers();
  if (existingUsers.length === 0) {
    await storage.createUser({
      username: "admin",
      password: "admin123",
      nama: "Administrator",
      role: "ADMIN",
      active: true,
    });
    console.log("Default admin created: username=admin, password=admin123");
  }

  // Clients
  app.get(api.clients.list.path, async (req, res) => {
    const clients = await storage.getClients();
    res.json(clients);
  });

  app.post(api.clients.create.path, async (req, res) => {
    try {
      const input = api.clients.create.input.parse(req.body);
      const client = await storage.createClient(input);
      res.status(201).json(client);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.put(api.clients.update.path, async (req, res) => {
    const client = await storage.updateClient(Number(req.params.id), req.body);
    res.json(client);
  });
  
  app.delete(api.clients.delete.path, async (req, res) => {
    await storage.deleteClient(Number(req.params.id));
    res.status(204).send();
  });


  // Services
  app.get(api.services.list.path, async (req, res) => {
    const services = await storage.getServices();
    res.json(services);
  });

  app.post(api.services.create.path, async (req, res) => {
    try {
      const input = api.services.create.input.parse(req.body);
      const service = await storage.createService(input);
      res.status(201).json(service);
    } catch (e) {
       res.status(400).json({ message: "Invalid input" });
    }
  });
  
  app.put(api.services.update.path, async (req, res) => {
     const service = await storage.updateService(Number(req.params.id), req.body);
     res.json(service);
  });
  
  app.delete(api.services.delete.path, async (req, res) => {
    await storage.deleteService(Number(req.params.id));
    res.status(204).send();
  });


  // Transactions
  app.get(api.transactions.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const status = req.query.status as string | undefined;
    const jenisKwitansi = req.query.jenisKwitansi as string | undefined;
    
    let transactions = await storage.getTransactions();
    
    if (search) {
      const searchLower = search.toLowerCase();
      transactions = transactions.filter((t: any) => 
        t.noKwitansi?.toLowerCase().includes(searchLower) ||
        t.snapshotNamaNasabah?.toLowerCase().includes(searchLower) ||
        t.noPolisi?.toLowerCase().includes(searchLower)
      );
    }
    
    if (status) {
      transactions = transactions.filter((t: any) => t.status === status);
    }
    
    if (jenisKwitansi) {
      transactions = transactions.filter((t: any) => t.jenisKwitansi === jenisKwitansi);
    }
    
    res.json(transactions);
  });

  app.get(api.transactions.get.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    const transaction = await storage.getTransaction(id);
    if (!transaction) return res.status(404).json({ message: "Not found" });
    res.json(transaction);
  });

  app.post(api.transactions.create.path, async (req, res) => {
    try {
      const input = api.transactions.create.input.parse(req.body);
      // Sanitize any NaN values to 0
      const sanitized = { ...input };
      const numFields = ['bbnkb', 'pkbPokok', 'pkbDenda', 'swdklljPokok', 'swdklljDenda', 
        'admSTNK', 'admTNKB', 'pnbpNopolPilihan', 'pajakTerlambatTahun', 'pajakTerlambatNominal',
        'biayaProses', 'biayaJasa', 'biayaLainnya', 'totalEstimasi', 'pembulatan', 'totalAkhir', 'dpAmount'] as const;
      for (const field of numFields) {
        if (sanitized[field] === undefined || Number.isNaN(sanitized[field])) {
          (sanitized as any)[field] = 0;
        }
      }
      const transaction = await storage.createTransaction(sanitized);
      res.status(201).json(transaction);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.put(api.transactions.update.path, async (req, res) => {
    // Sanitize any NaN values to 0
    const sanitized = { ...req.body };
    const numFields = ['bbnkb', 'pkbPokok', 'pkbDenda', 'swdklljPokok', 'swdklljDenda', 
      'admSTNK', 'admTNKB', 'pnbpNopolPilihan', 'pajakTerlambatTahun', 'pajakTerlambatNominal',
      'biayaProses', 'biayaJasa', 'biayaLainnya', 'totalEstimasi', 'pembulatan', 'totalAkhir', 'dpAmount'];
    for (const field of numFields) {
      if (sanitized[field] !== undefined && Number.isNaN(Number(sanitized[field]))) {
        sanitized[field] = 0;
      }
    }
    const transaction = await storage.updateTransaction(Number(req.params.id), sanitized);
    res.json(transaction);
  });
  
  app.delete(api.transactions.delete.path, async (req, res) => {
    try {
      await storage.deleteTransaction(Number(req.params.id));
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Gagal menghapus transaksi" });
    }
  });

  app.post(api.transactions.bulkPayment.path, async (req, res) => {
    try {
      const { ids, action, tanggalDibayar, metode } = bulkPaymentSchema.parse(req.body);
      
      if (action === "mark_paid") {
        // Update each transaction with its own totalAkhir as dpAmount
        for (const id of ids) {
          const tx = await storage.getTransaction(id);
          if (tx) {
            await storage.bulkUpdatePayment([id], {
              tanggalDibayar: tanggalDibayar ? new Date(tanggalDibayar) : new Date(),
              metode,
              dpAmount: tx.totalAkhir ?? 0 // Each transaction gets its own total as payment
            });
          }
        }
      } else {
        // Unmark paid
        await storage.bulkUpdateStatus(ids, "DITERBITKAN");
      }
      
      res.json({ message: "Success", count: ids.length });
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid input" });
    }
  });


  // Invoices
  app.get(api.invoices.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const status = req.query.status as string | undefined;
    
    let invoices = await storage.getInvoices();
    
    if (search) {
      const searchLower = search.toLowerCase();
      invoices = invoices.filter((inv: any) => 
        inv.noInvoice?.toLowerCase().includes(searchLower) ||
        inv.transaction?.snapshotNamaNasabah?.toLowerCase().includes(searchLower) ||
        inv.transaction?.noKwitansi?.toLowerCase().includes(searchLower)
      );
    }
    
    if (status) {
      invoices = invoices.filter((inv: any) => inv.status === status);
    }
    
    res.json(invoices);
  });

  app.get("/api/invoices/eligible", async (req, res) => {
    const transactions = await storage.getEligibleTransactionsForInvoice();
    res.json(transactions);
  });

  app.get(api.invoices.get.path, async (req, res) => {
    const invoice = await storage.getInvoice(Number(req.params.id));
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.json(invoice);
  });

  app.post(api.invoices.generate.path, async (req, res) => {
    try {
      const data = generateInvoiceSchema.parse(req.body);
      const { transactionId, bpkbActual, pkbActual, swdkljActual, dendaActual, admSTNKActual, admTNKBActual, 
              pnbpNopolPilihanActual, pajakTerlambatActual, biayaProsesActual, biayaLainnyaActual,
              kertasGesek, legalitirCF, jasaBCC, pembayaranDiterima, dokumenKTP, dokumenBPKB, dokumenSTNK } = data;
      
      // Check if exists
      const existing = await storage.getInvoiceByTransactionId(transactionId);
      if (existing) {
        return res.status(400).json({ message: "Invoice already exists" });
      }

      const transaction = await storage.getTransaction(transactionId);
      if (!transaction) {
         return res.status(404).json({ message: "Transaction not found" });
      }

      // Get total estimasi from transaction
      const totalEstimasi = transaction.totalAkhir || 0;
      
      // Calculate total realisasi from actual costs
      const totalRealisasi = (bpkbActual || 0) + (pkbActual || 0) + (swdkljActual || 0) + (dendaActual || 0) + 
                          (admSTNKActual || 0) + (admTNKBActual || 0) + 
                          (pnbpNopolPilihanActual || 0) + (pajakTerlambatActual || 0) + (biayaProsesActual || 0) + (biayaLainnyaActual || 0) +
                          (kertasGesek || 0) + (legalitirCF || 0) + (jasaBCC || 0);
      const pembayaran = pembayaranDiterima || 0;
      const sisa = totalRealisasi - pembayaran;
      
      // Calculate selisih (difference between actual and estimated)
      const selisih = totalRealisasi - totalEstimasi;
      let selisihType: "KURANG_BAYAR" | "LEBIH_BAYAR" | "LUNAS" = "LUNAS";
      if (selisih > 0) {
        selisihType = "KURANG_BAYAR"; // Nasabah kurang bayar, harus tambah bayar
      } else if (selisih < 0) {
        selisihType = "LEBIH_BAYAR"; // Nasabah lebih bayar, kita harus kembalikan
      }

      const invoice = await storage.createInvoice({
        transactionId,
        totalInvoice: totalRealisasi,
        pembayaran,
        sisa,
        status: pembayaran >= totalRealisasi ? "LUNAS" : "TERBIT",
        tanggalInvoice: new Date(),
        totalEstimasi,
        totalRealisasi,
        selisih,
        selisihType,
        bpkbActual: bpkbActual || 0,
        pkbActual: pkbActual || 0,
        swdkljActual: swdkljActual || 0,
        dendaActual: dendaActual || 0,
        admSTNKActual: admSTNKActual || 0,
        admTNKBActual: admTNKBActual || 0,
        pnbpNopolPilihanActual: pnbpNopolPilihanActual || 0,
        pajakTerlambatActual: pajakTerlambatActual || 0,
        biayaProsesActual: biayaProsesActual || 0,
        biayaLainnyaActual: biayaLainnyaActual || 0,
        kertasGesek: kertasGesek || 0,
        legalitirCF: legalitirCF || 0,
        jasaBCC: jasaBCC || 0,
        dokumenKTP,
        dokumenBPKB,
        dokumenSTNK,
      });
      
      res.status(201).json(invoice);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Mark invoice settlement (selisih selesai)
  app.post("/api/invoices/:id/settle", async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
      
      const invoice = await storage.getInvoice(id);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });
      
      const { keterangan } = req.body || {};
      
      const updated = await storage.updateInvoice(id, {
        selisihSelesai: true,
        tanggalSelisaiSelesai: new Date(),
        keteranganSelisih: keterangan || ((invoice.sisa || 0) > 0 ? "Kurang bayar sudah ditambahkan" : "Lebih bayar sudah dikembalikan"),
        status: "LUNAS",
      });
      
      res.json(updated);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Failed to update" });
    }
  });

  // Dashboard & Reports (admin only)
  app.get(api.dashboard.summary.path, ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });
  
  app.get(api.reports.partner.path, ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
     const transactions = await storage.getTransactions();
     res.json(transactions); 
  });
  
  app.get(api.reports.operational.path, ensureAuthenticated, requireRole("ADMIN"), async (req, res) => {
      const transactions = await storage.getTransactions();
      res.json(transactions);
  });

  return httpServer;
}
