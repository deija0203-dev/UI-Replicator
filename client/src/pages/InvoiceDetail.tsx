import { Layout } from "@/components/layout/Layout";
import { useInvoice } from "@/hooks/use-invoices";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
              <h3 className="font-semibold mb-4">Rincian Biaya Realisasi</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">BPKB:</span>
                  <span>Rp {(invoice.bpkbActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">PKB:</span>
                  <span>Rp {(invoice.pkbActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SWDKLLJ:</span>
                  <span>Rp {(invoice.swdkljActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Denda:</span>
                  <span>Rp {(invoice.dendaActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ADM STNK:</span>
                  <span>Rp {(invoice.admSTNKActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">ADM TNKB:</span>
                  <span>Rp {(invoice.admTNKBActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">PNBP Nopol:</span>
                  <span>Rp {(invoice.pnbpNopolPilihanActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pajak Terlambat:</span>
                  <span>Rp {(invoice.pajakTerlambatActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Biaya Proses:</span>
                  <span>Rp {(invoice.biayaProsesActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Biaya Lainnya:</span>
                  <span>Rp {(invoice.biayaLainnyaActual || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Kertas Gesek:</span>
                  <span>Rp {(invoice.kertasGesek || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Legalitir CF:</span>
                  <span>Rp {(invoice.legalitirCF || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Jasa BCC:</span>
                  <span>Rp {(invoice.jasaBCC || 0).toLocaleString()}</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Total Realisasi:</span>
                  <span>Rp {(invoice.totalRealisasi || invoice.totalInvoice || 0).toLocaleString()}</span>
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
        <div className="space-y-4">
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
                  <span>Rp {(invoice.totalInvoice || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-blue-600">
                  <span>Pembayaran:</span>
                  <span>Rp {(invoice.pembayaran || 0).toLocaleString()}</span>
                </div>
                <hr className="my-2" />
                <div className={`flex justify-between font-bold text-lg ${(invoice.sisa || 0) > 0 ? "text-orange-600" : "text-green-600"}`}>
                  <span>{(invoice.sisa || 0) > 0 ? "Sisa Bayar:" : "Lunas"}</span>
                  <span>Rp {Math.abs(invoice.sisa || 0).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Selisih Card */}
          <Card className={
            invoice.selisihType === "KURANG_BAYAR" 
              ? "border-orange-200 bg-orange-50 dark:bg-orange-950/20 dark:border-orange-800" 
              : invoice.selisihType === "LEBIH_BAYAR"
              ? "border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800"
              : "border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800"
          }>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Selisih Biaya</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Estimasi:</span>
                  <span>Rp {(invoice.totalEstimasi || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Realisasi:</span>
                  <span>Rp {(invoice.totalRealisasi || invoice.totalInvoice || 0).toLocaleString()}</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Selisih:</span>
                  <span className={
                    invoice.selisihType === "KURANG_BAYAR" 
                      ? "text-orange-600" 
                      : invoice.selisihType === "LEBIH_BAYAR"
                      ? "text-blue-600"
                      : "text-green-600"
                  }>
                    {(invoice.selisih || 0) > 0 ? "+" : ""}{(invoice.selisih || 0).toLocaleString()}
                  </span>
                </div>
                <div className="mt-2">
                  <Badge 
                    variant="secondary"
                    className={
                      invoice.selisihType === "KURANG_BAYAR" 
                        ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" 
                        : invoice.selisihType === "LEBIH_BAYAR"
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                        : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    }
                    data-testid="badge-selisih-type"
                  >
                    {invoice.selisihType === "KURANG_BAYAR" 
                      ? "Kurang Bayar" 
                      : invoice.selisihType === "LEBIH_BAYAR"
                      ? "Lebih Bayar"
                      : "Lunas"}
                  </Badge>
                </div>
                {invoice.selisihType === "KURANG_BAYAR" && (
                  <p className="text-xs text-orange-600 mt-2">Nasabah harus membayar tambahan</p>
                )}
                {invoice.selisihType === "LEBIH_BAYAR" && (
                  <p className="text-xs text-blue-600 mt-2">Kelebihan bayar dikembalikan ke nasabah</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Dokumen */}
          {(invoice.dokumenKTP || invoice.dokumenBPKB || invoice.dokumenSTNK) && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Dokumen</h3>
                <div className="space-y-2 text-sm">
                  {invoice.dokumenKTP && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">KTP:</span>
                      <span>{invoice.dokumenKTP}</span>
                    </div>
                  )}
                  {invoice.dokumenBPKB && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">BPKB:</span>
                      <span>{invoice.dokumenBPKB}</span>
                    </div>
                  )}
                  {invoice.dokumenSTNK && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">STNK:</span>
                      <span>{invoice.dokumenSTNK}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
