import { Layout } from "@/components/layout/Layout";
import { useInvoices } from "@/hooks/use-invoices";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Link } from "wouter";
import { format } from "date-fns";
import { FileText, Plus, Eye, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function InvoicesList() {
  const { data: invoices, isLoading } = useInvoices();

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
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

      <div className="bg-card rounded-xl border border-border shadow-sm p-0 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">Loading...</div>
        ) : (
          <table className="w-full caption-bottom text-sm text-left">
            <thead className="bg-muted/30 [&_tr]:border-b">
              <tr className="border-b transition-colors">
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">No Invoice</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Tanggal</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Ref. Transaksi</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Nasabah</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Status</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Total</th>
                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {invoices?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    Belum ada invoice diterbitkan
                  </td>
                </tr>
              ) : (
                invoices?.map((inv: any) => (
                  <tr key={inv.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-mono font-medium">{inv.noInvoice}</td>
                    <td className="p-4">{format(new Date(inv.tanggalInvoice), "dd/MM/yyyy")}</td>
                    <td className="p-4 text-muted-foreground">{inv.transaction?.noKwitansi}</td>
                    <td className="p-4 font-medium">{inv.transaction?.snapshotNamaNasabah}</td>
                    <td className="p-4"><StatusBadge status={inv.status} /></td>
                    <td className="p-4 text-right font-medium text-primary">Rp {inv.totalInvoice.toLocaleString()}</td>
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
                            <Link href={`/invoices/${inv.id}`} className="cursor-pointer">
                              <Eye className="mr-2 h-4 w-4" /> Detail
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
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
