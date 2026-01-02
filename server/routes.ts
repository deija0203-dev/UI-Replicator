
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, bulkPaymentSchema, generateInvoiceSchema } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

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
    const transactions = await storage.getTransactions();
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
    await storage.deleteTransaction(Number(req.params.id));
    res.status(204).send();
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
    const invoices = await storage.getInvoices();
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
      const { transactionId, bpkbActual, pkbActual, swdkljActual, dendaActual, admSTNKActual, admTNKBActual, kertasGesek, legalitirCF, jasaBCC, pembayaranDiterima, dokumenKTP, dokumenBPKB, dokumenSTNK } = data;
      
      // Check if exists
      const existing = await storage.getInvoiceByTransactionId(transactionId);
      if (existing) {
        return res.status(400).json({ message: "Invoice already exists" });
      }

      const transaction = await storage.getTransaction(transactionId);
      if (!transaction) {
         return res.status(404).json({ message: "Transaction not found" });
      }

      // Calculate total invoice from actual costs
      const actualTotal = (bpkbActual || 0) + (pkbActual || 0) + (swdkljActual || 0) + (dendaActual || 0) + 
                          (admSTNKActual || 0) + (admTNKBActual || 0) + (kertasGesek || 0) + (legalitirCF || 0) + (jasaBCC || 0);
      const pembayaran = pembayaranDiterima || 0;
      const sisa = actualTotal - pembayaran;

      const invoice = await storage.createInvoice({
        transactionId,
        totalInvoice: actualTotal,
        pembayaran,
        sisa,
        status: pembayaran >= actualTotal ? "LUNAS" : "TERBIT",
        tanggalInvoice: new Date(),
        bpkbActual: bpkbActual || 0,
        pkbActual: pkbActual || 0,
        swdkljActual: swdkljActual || 0,
        dendaActual: dendaActual || 0,
        admSTNKActual: admSTNKActual || 0,
        admTNKBActual: admTNKBActual || 0,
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

  // Dashboard & Reports
  app.get(api.dashboard.summary.path, async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });
  
  app.get(api.reports.partner.path, async (req, res) => {
     const transactions = await storage.getTransactions();
     res.json(transactions); 
  });
  
  app.get(api.reports.operational.path, async (req, res) => {
      const transactions = await storage.getTransactions();
      res.json(transactions);
  });

  return httpServer;
}
