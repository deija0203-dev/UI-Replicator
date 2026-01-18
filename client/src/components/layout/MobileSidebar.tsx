import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Users,
  Settings,
  FileBarChart,
  ClipboardList,
  LogOut,
  UserCog,
  Menu,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, adminOnly: true },
  { name: "Transaksi", href: "/transactions", icon: ClipboardList },
  { name: "Buat Baru", href: "/transactions/new", icon: FileText, indent: true },
  { name: "Bulk Bayar", href: "/transactions/bulk-payment", icon: CreditCard, indent: true },
  { name: "Invoices", href: "/invoices", icon: FileText },
  { name: "Nasabah", href: "/master/clients", icon: Users },
  { name: "Jasa", href: "/master/services", icon: Settings },
  { name: "Laporan", href: "/reports", icon: FileBarChart, adminOnly: true },
];

export function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const { user, isAdmin, logout } = useAuth();

  async function handleLogout() {
    await logout();
    setLocation("/login");
    setOpen(false);
  }

  function handleNavClick() {
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">B</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Biro Jasa</span>
          </SheetTitle>
        </SheetHeader>
        
        <div className="flex flex-col h-[calc(100%-60px)] justify-between">
          <nav className="p-4 space-y-1">
            {navigation
              .filter((item) => !item.adminOnly || isAdmin)
              .map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={handleNavClick}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-md transition-colors",
                  item.indent && "ml-4",
                  location === item.href
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
            
            {isAdmin && (
              <Link
                href="/users"
                onClick={handleNavClick}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-md transition-colors",
                  location === "/users"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <UserCog className="h-4 w-4" />
                Manajemen User
              </Link>
            )}
          </nav>

          <div className="p-4 border-t border-border space-y-3">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                <Users className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-sm font-medium truncate">{user?.nama || "User"}</span>
                <span className="text-xs text-muted-foreground">{user?.role || ""}</span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleLogout}
              data-testid="button-mobile-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
