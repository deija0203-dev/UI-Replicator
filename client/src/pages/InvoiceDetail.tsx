import { Layout } from "@/components/layout/Layout";
import { useInvoice } from "@/hooks/use-invoices";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { format } from "date-fns";
import { formatJenisKwitansi } from "@/lib/utils-transaction";

export default function InvoiceDetail() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/invoices/:id");
  if (!match) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground">Invoice tidak ditemukan</div>
      </Layout>
    );
  }
  const id = Number(params.id);
  const { data: invoice, isLoading } = useInvoice(id);

  const handlePrint = () => {
    setLocation(`/invoices/${id}/print`);
  };

  const handleDownloadPDF = () => {
    alert("Download PDF feature coming soon");
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="p-8 text-center">Loading...</div>
      </Layout>
    );
  }

  if (!invoice) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground">Invoice tidak ditemukan</div>
      </Layout>
    );
  }

  const tx = invoice.transaction;

  return (
    <Layout>
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/invoices")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Detail Invoice</h1>
          <p className="text-muted-foreground mt-1">{invoice.noInvoice}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Cetak
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Info Invoice & Transaksi */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Informasi Invoice</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">No Invoice</p>
                  <p className="font-mono font-semibold">{invoice.noInvoice}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Ref. Transaksi</p>
                  <p className="font-mono font-semibold">{tx.noKwitansi}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Tanggal Invoice</p>
                  <p>{format(new Date(invoice.tanggalInvoice), "dd/MM/yyyy")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Nasabah</p>
                  <p>{tx.snapshotNamaNasabah}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rincian Biaya Aktual */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Rincian Biaya Aktual</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Biaya Jasa:</span>
                  <span>Rp {invoice.biayaJasaActual.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pajak:</span>
                  <span>Rp {invoice.pajakActual.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SWDKLJ:</span>
                  <span>Rp {invoice.swdkljActual.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tunggakan:</span>
                  <span>Rp {invoice.tunggakanActual.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Biaya Tambahan:</span>
                  <span>Rp {invoice.biayaTambahanActual.toLocaleString()}</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Subtotal:</span>
                  <span>Rp {invoice.totalInvoice.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Kendaraan */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Data Kendaraan</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">No Polisi</p>
                  <p className="font-mono font-semibold uppercase">{tx.noPolisi}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Jenis Kendaraan</p>
                  <p>{tx.jenisKendaraan}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Merk / Tahun</p>
                  <p>{tx.merkTahun}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Summary Pembayaran</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <div className="mt-1"><StatusBadge status={invoice.status} /></div>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Total Invoice:</span>
                  <span>Rp {invoice.totalInvoice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-blue-600">
                  <span>Pembayaran:</span>
                  <span>Rp {invoice.pembayaran.toLocaleString()}</span>
                </div>
                <hr className="my-2" />
                <div className={`flex justify-between font-bold text-lg ${invoice.sisa > 0 ? "text-orange-600" : "text-green-600"}`}>
                  <span>{invoice.sisa > 0 ? "Sisa:" : "Lebih:"}</span>
                  <span>Rp {Math.abs(invoice.sisa).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
