
import { storage } from "./storage";

async function main() {
  console.log("Seeding database...");
  try {
      const clients = await storage.getClients();
      let client1, client2;

      if (clients.length === 0) {
          console.log("Seeding clients...");
          client1 = await storage.createClient({
              namaNasabah: "Ahmad Santoso",
              namaSTNK: "Ahmad Santoso",
              alamat: "Jl. Merdeka No. 123, Jakarta",
              noRekening: "1234567890"
          });
          client2 = await storage.createClient({
              namaNasabah: "Siti Rahayu",
              namaSTNK: "Siti Rahayu",
              alamat: "Jl. Sudirman No. 45, Bandung",
              noRekening: "0987654321"
          });
      } else {
          client1 = clients[0];
          client2 = clients[1];
      }

      const services = await storage.getServices();
      let service1, service2;

      if (services.length === 0) {
          console.log("Seeding services...");
          service1 = await storage.createService({
              namaProses: "Perpanjang STNK Motor",
              hargaDefault: 150000,
              keterangan: "Perpanjangan STNK tahunan"
          });
          service2 = await storage.createService({
              namaProses: "Balik Nama Mobil",
              hargaDefault: 850000,
              keterangan: "Balik nama dari pemilik lama"
          });
      } else {
          service1 = services[0];
          service2 = services[1];
      }

      const transactions = await storage.getTransactions();
      if (transactions.length === 0) {
          console.log("Seeding transactions...");
          
          // Transaction 1: DITERBITKAN (Adira)
          const tx1 = await storage.createTransaction({
              jenisKwitansi: "Adira (ADR)",
              status: "DITERBITKAN",
              tempatPembuatan: "Jakarta",
              metode: "TRANSFER",
              clientId: client1!.id,
              serviceId: service1!.id,
              snapshotNamaNasabah: client1!.namaNasabah,
              
              noKontrak: "ADR-2024-001",
              noPolisi: "B 1234 XYZ",
              jenisKendaraan: "MOTOR",
              merkTahun: "Honda Beat 2020",
              noBPKB: "BPKB123456",
              noMesin: "MH123456",
              noRangka: "RH123456",
              
              spgCroWp: "SPG-01",
              keterangan: "Perpanjang STNK",
              
              pkbPokok: 100000,
              swdklljPokok: 35000,
              admSTNK: 100000,
              biayaJasa: 150000,
              totalEstimasi: 385000,
              pembulatan: 0,
              totalAkhir: 385000,
              
              ttdPemohon: "Ahmad",
              ttdBiroJasa: "Admin",
              catatan: "Dokumen lengkap"
          });

          // Transaction 2: DIBAYAR (Adira)
          const tx2 = await storage.createTransaction({
              jenisKwitansi: "Adira (ADR)",
              status: "DIBAYAR",
              tempatPembuatan: "Bandung",
              metode: "TRANSFER",
              clientId: client2!.id,
              serviceId: service2!.id,
              snapshotNamaNasabah: client2!.namaNasabah,
              
              noKontrak: "ADR-2024-002",
              noPolisi: "D 5678 ABC",
              jenisKendaraan: "MOBIL",
              merkTahun: "Toyota Avanza 2019",
              noBPKB: "BPKB654321",
              noMesin: "MH654321",
              noRangka: "RH654321",
              
              spgCroWp: "CRO-02",
              keterangan: "Balik Nama",
              
              bbnkb: 1000000,
              pkbPokok: 2500000,
              swdklljPokok: 143000,
              admSTNK: 200000,
              admTNKB: 100000,
              biayaJasa: 850000,
              totalEstimasi: 4793000,
              pembulatan: 0,
              totalAkhir: 4793000,
              
              ttdPemohon: "Siti",
              ttdBiroJasa: "Admin",
              catatan: "Lunas"
          });

          // Invoice for Transaction 2
          console.log("Seeding invoices...");
          await storage.createInvoice({
              transactionId: tx2.id,
              totalInvoice: tx2.totalAkhir || 0,
              pembayaran: tx2.totalAkhir || 0,
              sisa: 0,
              status: "LUNAS",
              tanggalInvoice: new Date(),
          });
      }
      
      console.log("Seeding completed successfully.");
      process.exit(0);
  } catch (error) {
      console.error("Seeding failed:", error);
      process.exit(1);
  }
}

main();
