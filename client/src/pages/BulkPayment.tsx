import { Layout } from "@/components/layout/Layout";
import { useTransactions, useBulkPayment } from "@/hooks/use-transactions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function BulkPayment() {
  // Only fetch transactions that are PUBLISHED (DITERBITKAN) and not yet PAID
  const { data: transactions, isLoading } = useTransactions({ status: "DITERBITKAN" });
  const bulkPaymentMutation = useBulkPayment();
  const { toast } = useToast();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const toggleSelectAll = () => {
    if (selectedIds.length === transactions?.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(transactions?.map((t: any) => t.id) || []);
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
      await bulkPaymentMutation.mutateAsync({ ids: selectedIds, action });
      toast({
        title: "Success",
        description: `Successfully updated ${selectedIds.length} transactions.`,
      });
      setSelectedIds([]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update transactions.",
        variant: "destructive",
      });
    }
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
            disabled={selectedIds.length === 0 || bulkPaymentMutation.isPending}
            onClick={() => handleBulkAction("mark_paid")}
            className="bg-green-600 hover:bg-green-700"
          >
            {bulkPaymentMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Tandai Lunas ({selectedIds.length})
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">Loading...</div>
        ) : (
          <table className="w-full caption-bottom text-sm text-left">
            <thead className="bg-muted/30 [&_tr]:border-b">
              <tr className="border-b transition-colors">
                <th className="h-12 px-4 w-[50px] align-middle">
                  <Checkbox 
                    checked={transactions?.length > 0 && selectedIds.length === transactions?.length}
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
              {transactions?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    Tidak ada transaksi yang perlu dibayar (Status: Diterbitkan)
                  </td>
                </tr>
              ) : (
                transactions?.map((trx: any) => (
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
