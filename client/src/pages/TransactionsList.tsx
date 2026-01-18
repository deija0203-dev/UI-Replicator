import { Layout } from "@/components/layout/Layout";
import { useTransactions, useDeleteTransaction } from "@/hooks/use-transactions";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FilterBar, type FilterConfig } from "@/components/ui/FilterBar";
import { format } from "date-fns";
import { 
  Plus, 
  Trash2, 
  Eye, 
  MoreHorizontal 
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TransactionsList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [jenisKwitansi, setJenisKwitansi] = useState("all");
  const { toast } = useToast();
  
  const { data: transactions, isLoading } = useTransactions({ 
    search, 
    status: status !== "all" ? status : undefined,
    jenisKwitansi: jenisKwitansi !== "all" ? jenisKwitansi : undefined 
  });
  const deleteMutation = useDeleteTransaction();
  
  const filters: FilterConfig[] = [
    {
      key: "status",
      label: "Status",
      value: status,
      onChange: setStatus,
      options: [
        { value: "DRAFT", label: "Draft" },
        { value: "DITERBITKAN", label: "Diterbitkan" },
        { value: "DIBAYAR", label: "Dibayar" },
        { value: "VOID", label: "Void" },
      ],
    },
    {
      key: "jenisKwitansi",
      label: "Jenis",
      value: jenisKwitansi,
      onChange: setJenisKwitansi,
      options: [
        { value: "ADR", label: "Adira (ADR)" },
        { value: "TWP", label: "TWP" },
        { value: "KPR", label: "KPR" },
      ],
    },
  ];

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setJenisKwitansi("all");
  };

  const handleDelete = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) {
      try {
        await deleteMutation.mutateAsync(id);
        toast({ title: "Berhasil", description: "Transaksi berhasil dihapus" });
      } catch (error: any) {
        const errorMessage = error?.message || "Gagal menghapus transaksi";
        toast({ 
          title: "Tidak Bisa Dihapus", 
          description: errorMessage,
          variant: "destructive" 
        });
      }
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Daftar Transaksi</h1>
          <p className="text-muted-foreground mt-1">Kelola semua transaksi biro jasa.</p>
        </div>
        <Link href="/transactions/new">
          <Button className="shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
            <Plus className="mr-2 h-4 w-4" />
            Buat Transaksi Baru
          </Button>
        </Link>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm p-4">
        <div className="mb-6">
          <FilterBar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari no kwitansi, nasabah, atau nopol..."
            filters={filters}
            onClearAll={clearFilters}
          />
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : transactions?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            Tidak ada data transaksi ditemukan
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {transactions?.map((trx: any) => (
                <div key={trx.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-mono font-medium text-sm">{trx.noKwitansi}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(trx.tanggalKwitansi), "dd/MM/yyyy")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={trx.status} />
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/transactions/${trx.id}`}><Eye className="mr-2 h-4 w-4" /> Detail</Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(trx.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div>
                    <p className="font-medium">{trx.snapshotNamaNasabah}</p>
                    <p className="text-xs text-muted-foreground">{trx.service?.namaProses}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="uppercase font-mono text-xs bg-muted px-2 py-1 rounded">{trx.noPolisi}</span>
                    <span className="font-medium text-primary">Rp {trx.totalAkhir.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block rounded-md border overflow-x-auto">
              <table className="w-full caption-bottom text-sm text-left">
                <thead className="[&_tr]:border-b bg-muted/30">
                  <tr className="border-b transition-colors">
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">No Kwitansi</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Tanggal</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Nasabah</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">No Polisi</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Jenis Proses</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Status</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Total</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {transactions?.map((trx: any) => (
                    <tr key={trx.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 font-mono font-medium">{trx.noKwitansi}</td>
                      <td className="p-4">{format(new Date(trx.tanggalKwitansi), "dd/MM/yyyy")}</td>
                      <td className="p-4 font-medium">{trx.snapshotNamaNasabah}</td>
                      <td className="p-4 uppercase font-mono">{trx.noPolisi}</td>
                      <td className="p-4">{trx.service?.namaProses}</td>
                      <td className="p-4"><StatusBadge status={trx.status} /></td>
                      <td className="p-4 text-right font-medium text-primary">Rp {trx.totalAkhir.toLocaleString()}</td>
                      <td className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                              <Link href={`/transactions/${trx.id}`}><Eye className="mr-2 h-4 w-4" /> Detail</Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(trx.id)}>
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
