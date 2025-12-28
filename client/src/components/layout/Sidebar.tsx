import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Users,
  Settings,
  FileBarChart,
  ClipboardList
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Transaksi", href: "/transactions", icon: ClipboardList },
  { name: "Buat Baru", href: "/transactions/new", icon: FileText, indent: true },
  { name: "Bulk Bayar", href: "/transactions/bulk-payment", icon: CreditCard, indent: true },
  { name: "Invoices", href: "/invoices", icon: FileText },
  { name: "Nasabah", href: "/master/clients", icon: Users },
  { name: "Jasa", href: "/master/services", icon: Settings },
  { name: "Laporan", href: "/reports", icon: FileBarChart },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-screen flex-col justify-between border-r bg-card px-4 py-6 w-64 fixed left-0 top-0 z-40 overflow-y-auto">
      <div>
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">B</span>
          </div>
          <span className="font-display font-bold text-xl tracking-tight">Biro Jasa</span>
        </div>

        <nav className="space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                item.indent && "ml-4",
                location === item.href
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-auto pt-6 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Admin User</span>
            <span className="text-xs text-muted-foreground">admin@birojasa.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}
