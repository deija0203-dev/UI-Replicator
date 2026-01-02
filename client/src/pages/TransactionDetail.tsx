import { Layout } from "@/components/layout/Layout";
import { useTransaction } from "@/hooks/use-transactions";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { format } from "date-fns";
import { formatJenisKwitansi } from "@/lib/utils-transaction";

export default function TransactionDetail() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/transactions/:id");
  const id = match ? Number(params.id) : 0;
  const { data: transaction, isLoading } = useTransaction(id);
  
  if (!match || isNaN(id) || id === 0) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground">Transaksi tidak ditemukan</div>
      </Layout>
    );
  }

  const handlePrint = () => {
    setLocation(`/transactions/${id}/print`);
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

  if (!transaction) {
    return (
      <Layout>
        <div className="p-8 text-center text-muted-foreground">Transaksi tidak ditemukan</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/transactions")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Detail Transaksi</h1>
          <p className="text-muted-foreground mt-1">{transaction.noKwitansi}</p>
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
          {/* Data Nasabah */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Data Nasabah & Kwitansi</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">No Kwitansi</p>
                  <p className="font-mono font-semibold">{transaction.noKwitansi}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Jenis Kwitansi</p>
                  <p className="font-semibold">{formatJenisKwitansi(transaction.jenisKwitansi)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Nasabah</p>
                  <p className="font-semibold">{transaction.snapshotNamaNasabah}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Nama Proses</p>
                  <p className="font-semibold">{transaction.service?.namaProses || "-"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Tanggal Kwitansi</p>
                  <p>{format(new Date(transaction.tanggalKwitansi), "dd/MM/yyyy")}</p>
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
                  <p className="font-mono font-semibold uppercase">{transaction.noPolisi}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Jenis Kendaraan</p>
                  <p>{transaction.jenisKendaraan}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Merk / Tahun</p>
                  <p>{transaction.merkTahun}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">No Kontrak</p>
                  <p className="font-mono">{transaction.noKontrak}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">No BPKB</p>
                  <p className="font-mono">{transaction.noBPKB}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">No Mesin</p>
                  <p className="font-mono text-xs">{transaction.noMesin}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">No Rangka</p>
                  <p className="font-mono text-xs">{transaction.noRangka}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rincian Biaya */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Rincian Biaya</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">BBNKB:</span><span>Rp {transaction.bbnkb.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">PKB Pokok:</span><span>Rp {transaction.pkbPokok.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">PKB Denda:</span><span>Rp {transaction.pkbDenda.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">SWDKLLJ Pokok:</span><span>Rp {transaction.swdklljPokok.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">SWDKLLJ Denda:</span><span>Rp {transaction.swdklljDenda.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">ADM STNK:</span><span>Rp {transaction.admSTNK.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">ADM TNKB:</span><span>Rp {transaction.admTNKB.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Biaya Proses:</span><span>Rp {transaction.biayaProses.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Biaya Jasa:</span><span>Rp {transaction.biayaJasa.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Biaya Lainnya:</span><span>Rp {transaction.biayaLainnya.toLocaleString()}</span></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Summary</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <div className="mt-1"><StatusBadge status={transaction.status} /></div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Estimasi:</span>
                  <span className="font-semibold">Rp {transaction.totalEstimasi.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pembulatan:</span>
                  <span>Rp {transaction.pembulatan.toLocaleString()}</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total Akhir:</span>
                  <span className="text-primary">Rp {transaction.totalAkhir.toLocaleString()}</span>
                </div>
                {transaction.dpAmount > 0 && (
                  <div className="flex justify-between text-blue-600">
                    <span>DP Pembayaran:</span>
                    <span>Rp {transaction.dpAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
