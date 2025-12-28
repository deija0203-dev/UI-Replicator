import { Layout } from "@/components/layout/Layout";
import { useTransactions, useDeleteTransaction } from "@/hooks/use-transactions";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { format } from "date-fns";
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  MoreHorizontal 
} from "lucide-react";
import { useState } from "react";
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
  const { data: transactions, isLoading } = useTransactions({ search });
  const deleteMutation = useDeleteTransaction();

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this transaction?")) {
      await deleteMutation.mutateAsync(id);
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
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari no kwitansi, nasabah, atau nopol..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="rounded-md border">
            <table className="w-full caption-bottom text-sm text-left">
              <thead className="[&_tr]:border-b bg-muted/30">
                <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground">No Kwitansi</th>
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Tgl Kwitansi</th>
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Nasabah</th>
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground">No Polisi</th>
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Jenis Proses</th>
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Status</th>
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Total</th>
                  <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {transactions?.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-muted-foreground">
                      Tidak ada data transaksi ditemukan
                    </td>
                  </tr>
                ) : (
                  transactions?.map((trx: any) => (
                    <tr key={trx.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 font-mono font-medium">{trx.noKwitansi}</td>
                      <td className="p-4">{format(new Date(trx.tanggalKwitansi), "dd/MM/yyyy")}</td>
                      <td className="p-4 font-medium">{trx.snapshotNamaNasabah}</td>
                      <td className="p-4 uppercase font-mono bg-muted/20 w-fit rounded px-2 py-1">{trx.noPolisi}</td>
                      <td className="p-4">{trx.service?.namaProses}</td>
                      <td className="p-4">
                        <StatusBadge status={trx.status} />
                      </td>
                      <td className="p-4 text-right font-medium text-primary">
                        Rp {trx.totalAkhir.toLocaleString()}
                      </td>
                      <td className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                              <Link href={`/transactions/${trx.id}`} className="cursor-pointer">
                                <Eye className="mr-2 h-4 w-4" /> Detail
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDelete(trx.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
