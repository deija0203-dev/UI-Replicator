import { Layout } from "@/components/layout/Layout";
import { useTransactions, useBulkPayment } from "@/hooks/use-transactions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function BulkPayment() {
  const { data: transactions, isLoading } = useTransactions();
  const filteredTransactions = transactions?.filter((t: any) => t.status === "DITERBITKAN" || t.status === "DRAFT") || [];
  const bulkPaymentMutation = useBulkPayment();
  const { toast } = useToast();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [tanggalDibayar, setTanggalDibayar] = useState<string>(new Date().toISOString().split('T')[0]);
  const [metode, setMetode] = useState<"TRANSFER" | "CASH">("TRANSFER");
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [pembayaranDiterima, setPembayaranDiterima] = useState<string>("");

  const selectedTransactions = useMemo(() => 
    filteredTransactions.filter((t: any) => selectedIds.includes(t.id)),
    [filteredTransactions, selectedIds]
  );

  const totalTagihan = useMemo(() => 
    selectedTransactions.reduce((sum: number, t: any) => sum + (t.totalAkhir || 0), 0),
    [selectedTransactions]
  );

  const pembayaranValue = useMemo(() => {
    const val = parseFloat(pembayaranDiterima.replace(/[^0-9]/g, ''));
    return isNaN(val) ? 0 : val;
  }, [pembayaranDiterima]);

  const selisih = useMemo(() => pembayaranValue - totalTagihan, [pembayaranValue, totalTagihan]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredTransactions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredTransactions.map((t: any) => t.id));
    }
  };

  const toggleSelect = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkAction = async (action: "mark_paid" | "unmark_paid") => {
    try {
      await bulkPaymentMutation.mutateAsync({ 
        ids: selectedIds, 
        action,
        tanggalDibayar: action === "mark_paid" ? tanggalDibayar : undefined,
        metode: action === "mark_paid" ? metode : undefined,
        dpAmount: action === "mark_paid" ? pembayaranValue : undefined,
      });
      toast({
        title: "Berhasil",
        description: `${selectedIds.length} transaksi berhasil ditandai lunas.`,
      });
      setSelectedIds([]);
      setShowPaymentForm(false);
      setPembayaranDiterima("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal memperbarui transaksi.",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/[^0-9]/g, '');
    if (!numericValue) return '';
    return parseInt(numericValue).toLocaleString('id-ID');
  };

  const handlePembayaranChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrency(e.target.value);
    setPembayaranDiterima(formatted);
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bulk Pembayaran</h1>
          <p className="text-muted-foreground mt-1">Tandai banyak transaksi sebagai lunas sekaligus.</p>
        </div>
        <div className="flex gap-2">
           <Button 
            variant="default"
            disabled={selectedIds.length === 0}
            onClick={() => setShowPaymentForm(!showPaymentForm)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Tandai Lunas ({selectedIds.length})
          </Button>
        </div>
      </div>

      {showPaymentForm && selectedIds.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Detail Pembayaran</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tanggal Dibayar</label>
              <Input 
                type="date" 
                value={tanggalDibayar}
                onChange={(e) => setTanggalDibayar(e.target.value)}
                data-testid="input-tanggal-dibayar"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Metode Pembayaran</label>
              <Select value={metode} onValueChange={(v: any) => setMetode(v)}>
                <SelectTrigger data-testid="select-metode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TRANSFER">Transfer</SelectItem>
                  <SelectItem value="CASH">Tunai</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Total Tagihan</label>
              <Input 
                type="text" 
                disabled
                value={`Rp ${totalTagihan.toLocaleString('id-ID')}`}
                className="bg-muted font-semibold"
                data-testid="text-total-tagihan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Pembayaran Diterima</label>
              <Input 
                type="text" 
                placeholder="Masukkan jumlah"
                value={pembayaranDiterima ? `Rp ${pembayaranDiterima}` : ''}
                onChange={handlePembayaranChange}
                className="font-semibold"
                data-testid="input-pembayaran-diterima"
              />
            </div>
          </div>

          {pembayaranValue > 0 && (
            <div className={`p-4 rounded-lg mb-4 ${selisih >= 0 ? 'bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800' : 'bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800'}`}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Total Tagihan</p>
                  <p className="font-semibold text-lg">Rp {totalTagihan.toLocaleString('id-ID')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pembayaran Diterima</p>
                  <p className="font-semibold text-lg text-blue-600">Rp {pembayaranValue.toLocaleString('id-ID')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">{selisih >= 0 ? 'Kelebihan (Kembalikan)' : 'Kekurangan (Tagih Lagi)'}</p>
                  <p className={`font-bold text-lg ${selisih >= 0 ? 'text-green-600' : 'text-orange-600'}`}>
                    Rp {Math.abs(selisih).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              onClick={() => handleBulkAction("mark_paid")}
              disabled={bulkPaymentMutation.isPending || pembayaranValue === 0}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-konfirmasi-pembayaran"
            >
              {bulkPaymentMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Konfirmasi Pembayaran
            </Button>
            <Button 
              variant="outline"
              onClick={() => setShowPaymentForm(false)}
              disabled={bulkPaymentMutation.isPending}
              data-testid="button-batal"
            >
              Batal
            </Button>
          </div>
        </div>
      )}

      <div className="bg-card rounded-xl border border-border shadow-sm p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">Loading...</div>
        ) : (
          <table className="w-full caption-bottom text-sm text-left">
            <thead className="bg-muted/30 [&_tr]:border-b">
              <tr className="border-b transition-colors">
                <th className="h-12 px-4 w-[50px] align-middle">
                  <Checkbox 
                    checked={filteredTransactions.length > 0 && selectedIds.length === filteredTransactions.length}
                    onCheckedChange={toggleSelectAll}
                  />
                </th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">No Kwitansi</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Tanggal</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Nasabah</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Status</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Total</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    Tidak ada transaksi yang perlu dibayar (Status: Draft atau Diterbitkan)
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((trx: any) => (
                  <tr key={trx.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4">
                      <Checkbox 
                        checked={selectedIds.includes(trx.id)}
                        onCheckedChange={() => toggleSelect(trx.id)}
                      />
                    </td>
                    <td className="p-4 font-mono font-medium">{trx.noKwitansi}</td>
                    <td className="p-4">{format(new Date(trx.tanggalKwitansi), "dd/MM/yyyy")}</td>
                    <td className="p-4">{trx.snapshotNamaNasabah}</td>
                    <td className="p-4"><StatusBadge status={trx.status} /></td>
                    <td className="p-4 text-right font-medium text-primary">Rp {trx.totalAkhir.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
