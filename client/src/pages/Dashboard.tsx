import { Layout } from "@/components/layout/Layout";
import { useDashboardSummary } from "@/hooks/use-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  CreditCard, 
  Banknote, 
  FileText, 
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const { data, isLoading, error } = useDashboardSummary();

  if (isLoading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl mt-8" />
      </Layout>
    );
  }

  if (error) return <div className="p-8 text-destructive">Failed to load dashboard</div>;

  const cards = [
    {
      title: "Total Transaksi",
      value: data?.cards.totalTransaksi,
      icon: FileText,
      description: "Semua transaksi",
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      title: "Belum Dibayar",
      value: data?.cards.belumDibayar,
      icon: AlertCircle,
      description: "Perlu ditindaklanjuti",
      color: "text-orange-600",
      bg: "bg-orange-50"
    },
    {
      title: "Sudah Dibayar",
      value: data?.cards.sudahDibayar,
      icon: Banknote,
      description: "Transaksi lunas",
      color: "text-green-600",
      bg: "bg-green-50"
    },
    {
      title: "Total Omzet",
      value: `Rp ${data?.cards.totalOmzet.toLocaleString()}`,
      icon: TrendingUp,
      description: "Pendapatan kotor",
      color: "text-purple-600",
      bg: "bg-purple-50"
    },
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground">
          {format(new Date(), "EEEE, d MMMM yyyy", { locale: id })}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <Card key={card.title} className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 mt-6">
        {/* Main Chart */}
        <Card className="col-span-1 lg:col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle>Statistik Transaksi Bulanan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.transaksiPerBulan}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}`}
                  />
                  <RechartsTooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="col-span-1 lg:col-span-3 shadow-sm">
          <CardHeader>
            <CardTitle>Distribusi Jenis Proses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.pieJenisProses}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="namaProses"
                  >
                    {data?.pieJenisProses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Transactions */}
      <Card className="mt-6 shadow-sm border-orange-100">
        <CardHeader className="bg-orange-50/50 border-b border-orange-100 rounded-t-xl">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-orange-600" />
            <CardTitle className="text-orange-900">Transaksi Lama Belum Selesai (&gt; 7 Hari)</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm text-left">
              <thead className="[&_tr]:border-b">
                <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Tgl Kwitansi</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">No Kwitansi</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Nasabah</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Proses</th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground">Total</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {data?.transaksiLama.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-muted-foreground">Tidak ada transaksi overdue</td>
                  </tr>
                ) : (
                  data?.transaksiLama.map((trx: any) => (
                    <tr key={trx.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-2">{format(new Date(trx.tanggalKwitansi), "dd/MM/yyyy")}</td>
                      <td className="p-2 font-medium">{trx.noKwitansi}</td>
                      <td className="p-2">{trx.snapshotNamaNasabah}</td>
                      <td className="p-2">{trx.service?.namaProses}</td>
                      <td className="p-2 text-right font-medium">Rp {trx.totalAkhir.toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </Layout>
  );
}
