import { Sidebar } from "./Sidebar";
import { MobileSidebar } from "./MobileSidebar";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col md:ml-64">
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between p-3 border-b bg-card">
          <MobileSidebar />
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">B</span>
            </div>
            <span className="font-display font-bold text-lg tracking-tight">Biro Jasa</span>
          </div>
          <div className="w-9" />
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
