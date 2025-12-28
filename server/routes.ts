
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
    const transaction = await storage.getTransaction(Number(req.params.id));
    if (!transaction) return res.status(404).json({ message: "Not found" });
    res.json(transaction);
  });

  app.post(api.transactions.create.path, async (req, res) => {
    try {
      const input = api.transactions.create.input.parse(req.body);
      const transaction = await storage.createTransaction(input);
      res.status(201).json(transaction);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.put(api.transactions.update.path, async (req, res) => {
     const transaction = await storage.updateTransaction(Number(req.params.id), req.body);
     res.json(transaction);
  });
  
  app.delete(api.transactions.delete.path, async (req, res) => {
    await storage.deleteTransaction(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.transactions.bulkPayment.path, async (req, res) => {
    try {
      const { ids, action } = bulkPaymentSchema.parse(req.body);
      const status = action === "mark_paid" ? "DIBAYAR" : "DITERBITKAN";
      await storage.bulkUpdateTransactionStatus(ids, status);
      res.json({ message: "Success", count: ids.length });
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });


  // Invoices
  app.get(api.invoices.list.path, async (req, res) => {
    const invoices = await storage.getInvoices();
    res.json(invoices);
  });

  app.post(api.invoices.generate.path, async (req, res) => {
    try {
      const { transactionId } = generateInvoiceSchema.parse(req.body);
      
      // Check if exists
      const existing = await storage.getInvoiceByTransactionId(transactionId);
      if (existing) {
        return res.status(400).json({ message: "Invoice already exists" });
      }

      const transaction = await storage.getTransaction(transactionId);
      if (!transaction) {
         return res.status(404).json({ message: "Transaction not found" });
      }

      const invoice = await storage.createInvoice({
        transactionId,
        totalInvoice: transaction.totalAkhir || 0,
        pembayaran: 0,
        sisa: transaction.totalAkhir || 0,
        status: "TERBIT",
        tanggalInvoice: new Date(),
      });
      res.status(201).json(invoice);
    } catch (e) {
       res.status(400).json({ message: "Invalid input" });
    }
  });

  // Dashboard & Reports
  app.get(api.dashboard.summary.path, async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });
  
  app.get(api.reports.partner.path, async (req, res) => {
     // Simplified implementation
     const transactions = await storage.getTransactions();
     res.json(transactions); 
  });
  
  app.get(api.reports.operational.path, async (req, res) => {
      const transactions = await storage.getTransactions();
      res.json(transactions);
  });

  // Seed endpoint (for initial setup)
  app.post("/api/seed", async (req, res) => {
      // Create Clients
      const client1 = await storage.createClient({
          namaNasabah: "Ahmad Santoso",
          namaSTNK: "Ahmad Santoso",
          alamat: "Jl. Merdeka No. 123, Jakarta",
          noRekening: "1234567890"
      });
      const client2 = await storage.createClient({
          namaNasabah: "Siti Rahayu",
          namaSTNK: "Siti Rahayu",
          alamat: "Jl. Sudirman No. 45, Bandung",
          noRekening: "0987654321"
      });

      // Create Services
      const service1 = await storage.createService({
          namaProses: "Perpanjang STNK Motor",
          hargaDefault: 150000,
          keterangan: "Perpanjangan STNK tahunan"
      });
      const service2 = await storage.createService({
          namaProses: "Balik Nama Mobil",
          hargaDefault: 850000,
          keterangan: "Balik nama dari pemilik lama"
      });
      
      res.json({ message: "Seeded successfully" });
  });

  return httpServer;
}
