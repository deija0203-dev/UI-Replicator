import { Layout } from "@/components/layout/Layout";
import { useInvoices, useSettleInvoice } from "@/hooks/use-invoices";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FilterBar, type FilterConfig } from "@/components/ui/FilterBar";
import { Link } from "wouter";
import { format } from "date-fns";
import { useState } from "react";
import { Plus, Eye, MoreHorizontal, CheckCircle, Printer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function InvoicesList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  
  const { data: invoices, isLoading } = useInvoices({ search, status });
  const settleMutation = useSettleInvoice();
  const { toast } = useToast();
  
  const filters: FilterConfig[] = [
    {
      key: "status",
      label: "Status",
      value: status,
      onChange: setStatus,
      options: [
        { value: "TERBIT", label: "Terbit" },
        { value: "LUNAS", label: "Lunas" },
      ],
    },
  ];

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
  };

  const handleSettle = async (inv: any) => {
    const selisih = inv.selisih || 0;
    const action = selisih > 0 ? "menambahkan kekurangan" : "mengembalikan kelebihan";
    
    if (confirm(`Konfirmasi ${action} sebesar Rp ${Math.abs(selisih).toLocaleString()}?`)) {
      try {
        await settleMutation.mutateAsync({ id: inv.id });
        toast({
          title: "Berhasil",
          description: `Selisih sudah diselesaikan.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Gagal memperbarui status.",
          variant: "destructive",
        });
      }
    }
  };

  const getSelisihBadge = (inv: any) => {
    const selisih = inv.selisih || 0;
    
    if (inv.selisihSelesai) {
      return <Badge variant="default" className="bg-green-600">Selesai</Badge>;
    }
    
    if (selisih === 0) {
      return <Badge variant="default" className="bg-green-600">Pas</Badge>;
    } else if (selisih > 0) {
      return <Badge variant="destructive">Kurang Rp {selisih.toLocaleString()}</Badge>;
    } else {
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">Lebih Rp {Math.abs(selisih).toLocaleString()}</Badge>;
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoice</h1>
          <p className="text-muted-foreground mt-1">Kelola tagihan nasabah.</p>
        </div>
        <Link href="/invoices/generate">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Generate Invoice
          </Button>
        </Link>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm p-4">
        <div className="mb-6">
          <FilterBar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari no invoice, nasabah, atau no kwitansi..."
            filters={filters}
            onClearAll={clearFilters}
          />
        </div>
        
        {isLoading ? (
          <div className="p-8 text-center">Loading...</div>
        ) : invoices?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            Belum ada invoice diterbitkan
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {invoices?.map((inv: any) => (
                <div key={inv.id} className="border rounded-lg p-4 space-y-3" data-testid={`card-invoice-${inv.id}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-mono font-medium text-sm">{inv.noInvoice}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(inv.tanggalInvoice), "dd/MM/yyyy")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={inv.status} />
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/invoices/${inv.id}`}><Eye className="mr-2 h-4 w-4" /> Detail</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/invoices/${inv.id}/print`}><Printer className="mr-2 h-4 w-4" /> Cetak</Link>
                          </DropdownMenuItem>
                          {!inv.selisihSelesai && (inv.selisih || 0) !== 0 && (
                            <DropdownMenuItem onClick={() => handleSettle(inv)}>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              {(inv.selisih || 0) > 0 ? "Tandai Ditambahkan" : "Tandai Dikembalikan"}
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div>
                    <p className="font-medium">{inv.transaction?.snapshotNamaNasabah}</p>
                    <p className="text-xs text-muted-foreground">{inv.transaction?.noKwitansi}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Estimasi</p>
                      <p className="font-mono">Rp {(inv.totalEstimasi || inv.transaction?.totalAkhir || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Realisasi</p>
                      <p className="font-mono text-primary">Rp {(inv.totalRealisasi || inv.totalInvoice || 0).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-muted-foreground">DP</p>
                      <p className="font-mono text-sm">Rp {(inv.transaction?.dpAmount || inv.pembayaran || 0).toLocaleString()}</p>
                    </div>
                    {getSelisihBadge(inv)}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto rounded-md border">
              <table className="w-full caption-bottom text-sm text-left">
                <thead className="bg-muted/30 [&_tr]:border-b">
                  <tr className="border-b transition-colors">
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">No Invoice</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Ref. Transaksi</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Tanggal</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Nasabah</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Jenis Proses</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Status</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">DP</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Estimasi</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Realisasi</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Selisih</th>
                    <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {invoices?.map((inv: any) => (
                    <tr key={inv.id} className="border-b transition-colors hover:bg-muted/50" data-testid={`row-invoice-${inv.id}`}>
                      <td className="p-4 font-mono font-medium">{inv.noInvoice}</td>
                      <td className="p-4 font-mono text-muted-foreground">{inv.transaction?.noKwitansi}</td>
                      <td className="p-4">{format(new Date(inv.tanggalInvoice), "dd/MM/yyyy")}</td>
                      <td className="p-4 font-medium">{inv.transaction?.snapshotNamaNasabah}</td>
                      <td className="p-4">{inv.transaction?.service?.namaProses}</td>
                      <td className="p-4"><StatusBadge status={inv.status} /></td>
                      <td className="p-4 text-right font-mono">Rp {(inv.transaction?.dpAmount || 0).toLocaleString()}</td>
                      <td className="p-4 text-right font-mono">Rp {(inv.totalEstimasi || inv.transaction?.totalAkhir || 0).toLocaleString()}</td>
                      <td className="p-4 text-right font-medium text-primary">Rp {(inv.totalRealisasi || inv.totalInvoice || 0).toLocaleString()}</td>
                      <td className="p-4">{getSelisihBadge(inv)}</td>
                      <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${inv.id}`}>
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/invoices/${inv.id}`} className="cursor-pointer">
                              <Eye className="mr-2 h-4 w-4" /> Detail
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/invoices/${inv.id}/print`} className="cursor-pointer">
                              <Printer className="mr-2 h-4 w-4" /> Cetak
                            </Link>
                          </DropdownMenuItem>
                          {!inv.selisihSelesai && (inv.selisih || 0) !== 0 && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleSettle(inv)}
                                className="cursor-pointer"
                                data-testid={`button-settle-${inv.id}`}
                              >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                {(inv.selisih || 0) > 0 ? "Tandai Sudah Ditambahkan" : "Tandai Sudah Dikembalikan"}
                              </DropdownMenuItem>
                            </>
                          )}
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
