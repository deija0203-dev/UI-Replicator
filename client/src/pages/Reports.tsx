import { Layout } from "@/components/layout/Layout";
import { useTransactions } from "@/hooks/use-transactions";
import { useServices } from "@/hooks/use-services";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { format } from "date-fns";
import { Download, FileSpreadsheet } from "lucide-react";
import { formatJenisKwitansi } from "@/lib/utils-transaction";
import * as XLSX from "xlsx";
import { useToast } from "@/hooks/use-toast";

const BIRO_NAME = "BIRO JASA KHATULISTIWA";

const months = [
  { value: "all", label: "Semua Bulan" },
  { value: "1", label: "Januari" },
  { value: "2", label: "Februari" },
  { value: "3", label: "Maret" },
  { value: "4", label: "April" },
  { value: "5", label: "Mei" },
  { value: "6", label: "Juni" },
  { value: "7", label: "Juli" },
  { value: "8", label: "Agustus" },
  { value: "9", label: "September" },
  { value: "10", label: "Oktober" },
  { value: "11", label: "November" },
  { value: "12", label: "Desember" },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, i) => ({
  value: String(currentYear - i),
  label: String(currentYear - i),
}));

export default function Reports() {
  const { data: transactions, isLoading } = useTransactions();
  const { data: services } = useServices();
  const { toast } = useToast();
  
  const [selectedYear, setSelectedYear] = useState<string>(String(currentYear));
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedProses, setSelectedProses] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<string>("operasional");

  const filterTransactions = (txList: any[], includeMonthFilter: boolean = true) => {
    return txList.filter((tx) => {
      const txDate = new Date(tx.tanggalKwitansi);
      const txYear = txDate.getFullYear();
      const txMonth = txDate.getMonth() + 1;

      if (selectedYear !== "all" && txYear !== parseInt(selectedYear)) return false;
      if (includeMonthFilter && selectedMonth !== "all" && txMonth !== parseInt(selectedMonth)) return false;
      if (selectedProses !== "all" && tx.service?.namaProses !== selectedProses) return false;

      return true;
    });
  };

  const filteredTransactions = transactions ? filterTransactions(transactions, true) : [];
  const yearlyTransactions = transactions ? filterTransactions(transactions, false) : [];

  const getFilterLabel = () => {
    const monthLabel = selectedMonth !== "all" ? months.find(m => m.value === selectedMonth)?.label : "Semua Bulan";
    const prosesLabel = selectedProses !== "all" ? selectedProses : "Semua Proses";
    return `${selectedYear}_${monthLabel}_${prosesLabel}`.replace(/\s+/g, "-");
  };

  const exportToExcel = (type: "operasional" | "partner" | "rekap") => {
    try {
      const wb = XLSX.utils.book_new();
      
      if (type === "operasional") {
        const data = filteredTransactions.map((tx: any) => {
          const txDate = new Date(tx.tanggalKwitansi);
          const minusPlus = (tx.dpAmount || 0) - (tx.totalAkhir || 0);
          return {
            "Tahun": txDate.getFullYear(),
            "Bulan": txDate.getMonth() + 1,
            "No Bon": tx.noKwitansi,
            "Tanggal": format(txDate, "dd/MM/yyyy"),
            "Jenis": tx.jenisKendaraan || "-",
            "No Polisi": tx.noPolisi,
            "Nama STNK": tx.client?.namaSTNK || "-",
            "Nama Nasabah": tx.snapshotNamaNasabah,
            "No Rek": tx.client?.noRekening || "-",
            "Metode": tx.metode,
            "Tgl Selesai": tx.tanggalDibayar ? format(new Date(tx.tanggalDibayar), "dd/MM/yyyy") : "-",
            "DP": tx.dpAmount || 0,
            "Biaya": tx.totalAkhir || 0,
            "Minus/Plus": minusPlus,
            "SPG/CRO/WP": tx.spgCroWp || "-",
            "Proses": tx.service?.namaProses || "-",
            "Keterangan": tx.keterangan || "-",
          };
        });
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, "Laporan Operasional");
        XLSX.writeFile(wb, `Laporan_Operasional_${getFilterLabel()}.xlsx`);
      } else if (type === "partner") {
        const data = filteredTransactions.map((tx: any) => {
          const txDate = new Date(tx.tanggalKwitansi);
          return {
            "Nama Biro": BIRO_NAME,
            "No Kwitansi": tx.noKwitansi,
            "No Kontrak": tx.noKontrak,
            "Nama Nasabah": tx.snapshotNamaNasabah,
            "Nama STNK": tx.client?.namaSTNK || "-",
            "No Polisi": tx.noPolisi,
            "No BPKB": tx.noBPKB,
            "No Mesin": tx.noMesin,
            "Jenis Proses": tx.service?.namaProses || "-",
            "Biaya": tx.totalAkhir || 0,
            "Metode": tx.metode,
            "Tgl Proses": format(txDate, "dd/MM/yyyy"),
            "Tgl Selesai": tx.tanggalDibayar ? format(new Date(tx.tanggalDibayar), "dd/MM/yyyy") : "-",
            "Keterangan": tx.keterangan || "-",
            "No Rek": tx.client?.noRekening || "-",
          };
        });
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, "Laporan Partner");
        XLSX.writeFile(wb, `Laporan_Partner_${getFilterLabel()}.xlsx`);
      } else if (type === "rekap") {
        // Rekap By Amount
        const { recap: rekapAmount, vehicleTypes } = getRekapByAmount();
        const amountData: any[] = [];
        const sortedMonthsAmount = Object.keys(rekapAmount).map(Number).sort((a, b) => a - b);
        const grandTotalAmount: Record<string, number> = {};
        
        sortedMonthsAmount.forEach((month) => {
          const row: any = { "Kode Bulan": month };
          let rowTotal = 0;
          vehicleTypes.forEach((vt) => {
            const amount = rekapAmount[month]?.[vt] || 0;
            row[vt] = amount;
            rowTotal += amount;
            grandTotalAmount[vt] = (grandTotalAmount[vt] || 0) + amount;
          });
          row["Grand Total"] = rowTotal;
          amountData.push(row);
        });
        
        const grandRowAmount: any = { "Kode Bulan": "Grand Total" };
        vehicleTypes.forEach((vt) => {
          grandRowAmount[vt] = grandTotalAmount[vt] || 0;
        });
        grandRowAmount["Grand Total"] = Object.values(grandTotalAmount).reduce((a, b) => a + b, 0);
        amountData.push(grandRowAmount);
        
        const wsAmount = XLSX.utils.json_to_sheet(amountData);
        XLSX.utils.book_append_sheet(wb, wsAmount, "Rekap By Amount");

        // Rekap By Unit
        const { recap: rekapUnit, vehicleTypes: vtUnit } = getRekapByUnit();
        const unitData: any[] = [];
        const sortedMonthsUnit = Object.keys(rekapUnit).map(Number).sort((a, b) => a - b);
        const grandTotalUnit: Record<string, number> = {};
        
        sortedMonthsUnit.forEach((month) => {
          const row: any = { "Kode Bulan": month };
          let rowTotal = 0;
          vtUnit.forEach((vt) => {
            const count = rekapUnit[month]?.[vt] || 0;
            row[vt] = count;
            rowTotal += count;
            grandTotalUnit[vt] = (grandTotalUnit[vt] || 0) + count;
          });
          row["Grand Total"] = rowTotal;
          unitData.push(row);
        });
        
        const grandRowUnit: any = { "Kode Bulan": "Grand Total" };
        vtUnit.forEach((vt) => {
          grandRowUnit[vt] = grandTotalUnit[vt] || 0;
        });
        grandRowUnit["Grand Total"] = Object.values(grandTotalUnit).reduce((a, b) => a + b, 0);
        unitData.push(grandRowUnit);
        
        const wsUnit = XLSX.utils.json_to_sheet(unitData);
        XLSX.utils.book_append_sheet(wb, wsUnit, "Rekap By Unit");

        // Rekap By Proses
        const { recap: rekapProses, processes } = getRekapByProses();
        const prosesData: any[] = [];
        const sortedMonthsProses = Object.keys(rekapProses).map(Number).sort((a, b) => a - b);
        const grandTotalProses: Record<string, number> = {};
        
        sortedMonthsProses.forEach((month) => {
          const row: any = { "Kode Bulan": month };
          let rowTotal = 0;
          processes.forEach((proc) => {
            const amount = rekapProses[month]?.[proc] || 0;
            row[proc] = amount;
            rowTotal += amount;
            grandTotalProses[proc] = (grandTotalProses[proc] || 0) + amount;
          });
          row["Grand Total"] = rowTotal;
          prosesData.push(row);
        });
        
        const grandRowProses: any = { "Kode Bulan": "Grand Total" };
        processes.forEach((proc) => {
          grandRowProses[proc] = grandTotalProses[proc] || 0;
        });
        grandRowProses["Grand Total"] = Object.values(grandTotalProses).reduce((a, b) => a + b, 0);
        prosesData.push(grandRowProses);
        
        const wsProses = XLSX.utils.json_to_sheet(prosesData);
        XLSX.utils.book_append_sheet(wb, wsProses, "Rekap By Proses");

        XLSX.writeFile(wb, `Laporan_Rekap_${selectedYear}.xlsx`);
      }
      
      toast({ title: "Berhasil", description: "File Excel berhasil di-download" });
    } catch (error) {
      toast({ title: "Error", description: "Gagal mengexport ke Excel", variant: "destructive" });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getProcessList = () => {
    const processes = new Set<string>();
    transactions?.forEach((tx: any) => {
      if (tx.service?.namaProses) {
        processes.add(tx.service.namaProses);
      }
    });
    return Array.from(processes);
  };

  const getRekapByAmount = () => {
    const recap: Record<number, Record<string, number>> = {};
    const vehicleTypes = new Set<string>();

    yearlyTransactions.forEach((tx: any) => {
      const txDate = new Date(tx.tanggalKwitansi);
      const month = txDate.getMonth() + 1;
      const vehicleType = tx.jenisKendaraan || "LAINNYA";
      
      vehicleTypes.add(vehicleType);
      
      if (!recap[month]) recap[month] = {};
      if (!recap[month][vehicleType]) recap[month][vehicleType] = 0;
      recap[month][vehicleType] += tx.totalAkhir || 0;
    });

    return { recap, vehicleTypes: Array.from(vehicleTypes) };
  };

  const getRekapByUnit = () => {
    const recap: Record<number, Record<string, number>> = {};
    const vehicleTypes = new Set<string>();

    yearlyTransactions.forEach((tx: any) => {
      const txDate = new Date(tx.tanggalKwitansi);
      const month = txDate.getMonth() + 1;
      const vehicleType = tx.jenisKendaraan || "LAINNYA";
      
      vehicleTypes.add(vehicleType);
      
      if (!recap[month]) recap[month] = {};
      if (!recap[month][vehicleType]) recap[month][vehicleType] = 0;
      recap[month][vehicleType] += 1;
    });

    return { recap, vehicleTypes: Array.from(vehicleTypes) };
  };

  const getRekapByProses = () => {
    const recap: Record<number, Record<string, number>> = {};
    const processes = new Set<string>();

    yearlyTransactions.forEach((tx: any) => {
      const txDate = new Date(tx.tanggalKwitansi);
      const month = txDate.getMonth() + 1;
      const proses = tx.service?.namaProses || "LAINNYA";
      
      processes.add(proses);
      
      if (!recap[month]) recap[month] = {};
      if (!recap[month][proses]) recap[month][proses] = 0;
      recap[month][proses] += tx.totalAkhir || 0;
    });

    return { recap, processes: Array.from(processes) };
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="p-8 text-center">Loading...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">Laporan</h1>
          <p className="text-muted-foreground mt-1">Export laporan ke Excel sesuai filter yang dipilih.</p>
        </div>
        <Button onClick={() => exportToExcel(activeTab as any)} data-testid="button-export-excel">
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Export ke Excel
        </Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-6 print:hidden">
        <div className="w-40">
          <label className="block text-sm font-medium mb-1">Tahun</label>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger data-testid="select-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year.value} value={year.value}>
                  {year.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-48">
          <label className="block text-sm font-medium mb-1">Bulan</label>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger data-testid="select-month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((month) => (
                <SelectItem key={month.value} value={month.value}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-56">
          <label className="block text-sm font-medium mb-1">Proses</label>
          <Select value={selectedProses} onValueChange={setSelectedProses}>
            <SelectTrigger data-testid="select-proses">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Proses</SelectItem>
              {getProcessList().map((proses) => (
                <SelectItem key={proses} value={proses}>
                  {proses}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="operasional" data-testid="tab-operasional">Laporan Operasional</TabsTrigger>
          <TabsTrigger value="partner" data-testid="tab-partner">Laporan Partner</TabsTrigger>
          <TabsTrigger value="rekap" data-testid="tab-rekap">Laporan Rekap</TabsTrigger>
        </TabsList>

        <TabsContent value="operasional">
          <Card>
            <CardHeader>
              <CardTitle>Laporan Operasional</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs border-collapse" data-testid="table-operasional">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="border p-2 text-left">Tahun</th>
                    <th className="border p-2 text-left">Bulan</th>
                    <th className="border p-2 text-left">No Bon</th>
                    <th className="border p-2 text-left">Tanggal</th>
                    <th className="border p-2 text-left">Jenis</th>
                    <th className="border p-2 text-left">No Polisi</th>
                    <th className="border p-2 text-left">Nama STNK</th>
                    <th className="border p-2 text-left">Nama Nasabah</th>
                    <th className="border p-2 text-left">No Rek</th>
                    <th className="border p-2 text-left">Metode</th>
                    <th className="border p-2 text-left">Tgl Selesai</th>
                    <th className="border p-2 text-right">DP</th>
                    <th className="border p-2 text-right">Biaya</th>
                    <th className="border p-2 text-right">Minus/Plus</th>
                    <th className="border p-2 text-left">SPG/CRO/WP</th>
                    <th className="border p-2 text-left">Proses</th>
                    <th className="border p-2 text-left">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={17} className="p-4 text-center text-muted-foreground">
                        Tidak ada data untuk filter yang dipilih
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx: any) => {
                      const txDate = new Date(tx.tanggalKwitansi);
                      const minusPlus = (tx.dpAmount || 0) - (tx.totalAkhir || 0);
                      return (
                        <tr key={tx.id} className="hover:bg-muted/30" data-testid={`row-operasional-${tx.id}`}>
                          <td className="border p-2">{txDate.getFullYear()}</td>
                          <td className="border p-2">{txDate.getMonth() + 1}</td>
                          <td className="border p-2 font-mono">{tx.noKwitansi}</td>
                          <td className="border p-2">{format(txDate, "dd/MM/yyyy")}</td>
                          <td className="border p-2">{tx.jenisKendaraan || "-"}</td>
                          <td className="border p-2">{tx.noPolisi}</td>
                          <td className="border p-2">{tx.client?.namaSTNK || "-"}</td>
                          <td className="border p-2">{tx.snapshotNamaNasabah}</td>
                          <td className="border p-2">{tx.client?.noRekening || "-"}</td>
                          <td className="border p-2">{tx.metode}</td>
                          <td className="border p-2">{tx.tanggalDibayar ? format(new Date(tx.tanggalDibayar), "dd/MM/yyyy") : "-"}</td>
                          <td className="border p-2 text-right">{formatCurrency(tx.dpAmount || 0)}</td>
                          <td className="border p-2 text-right">{formatCurrency(tx.totalAkhir || 0)}</td>
                          <td className={`border p-2 text-right ${minusPlus < 0 ? "text-red-500" : minusPlus > 0 ? "text-green-500" : ""}`}>
                            {formatCurrency(minusPlus)}
                          </td>
                          <td className="border p-2">{tx.spgCroWp || "-"}</td>
                          <td className="border p-2">{tx.service?.namaProses || "-"}</td>
                          <td className="border p-2">{tx.keterangan || "-"}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="partner">
          <Card>
            <CardHeader>
              <CardTitle>Laporan Partner - {BIRO_NAME}</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs border-collapse" data-testid="table-partner">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="border p-2 text-left">Nama Biro</th>
                    <th className="border p-2 text-left">No Kwitansi</th>
                    <th className="border p-2 text-left">No Kontrak</th>
                    <th className="border p-2 text-left">Nama Nasabah</th>
                    <th className="border p-2 text-left">Nama STNK</th>
                    <th className="border p-2 text-left">No Polisi</th>
                    <th className="border p-2 text-left">No BPKB</th>
                    <th className="border p-2 text-left">No Mesin</th>
                    <th className="border p-2 text-left">Jenis Proses</th>
                    <th className="border p-2 text-right">Biaya</th>
                    <th className="border p-2 text-left">Metode</th>
                    <th className="border p-2 text-left">Tgl Proses</th>
                    <th className="border p-2 text-left">Tgl Selesai</th>
                    <th className="border p-2 text-left">Keterangan</th>
                    <th className="border p-2 text-left">No Rek</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={15} className="p-4 text-center text-muted-foreground">
                        Tidak ada data untuk filter yang dipilih
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx: any) => {
                      const txDate = new Date(tx.tanggalKwitansi);
                      return (
                        <tr key={tx.id} className="hover:bg-muted/30" data-testid={`row-partner-${tx.id}`}>
                          <td className="border p-2 font-semibold">{BIRO_NAME}</td>
                          <td className="border p-2 font-mono">{tx.noKwitansi}</td>
                          <td className="border p-2">{tx.noKontrak}</td>
                          <td className="border p-2">{tx.snapshotNamaNasabah}</td>
                          <td className="border p-2">{tx.client?.namaSTNK || "-"}</td>
                          <td className="border p-2">{tx.noPolisi}</td>
                          <td className="border p-2">{tx.noBPKB}</td>
                          <td className="border p-2">{tx.noMesin}</td>
                          <td className="border p-2">{tx.service?.namaProses || "-"}</td>
                          <td className="border p-2 text-right">{formatCurrency(tx.totalAkhir || 0)}</td>
                          <td className="border p-2">{tx.metode}</td>
                          <td className="border p-2">{format(txDate, "dd/MM/yyyy")}</td>
                          <td className="border p-2">{tx.tanggalDibayar ? format(new Date(tx.tanggalDibayar), "dd/MM/yyyy") : "-"}</td>
                          <td className="border p-2">{tx.keterangan || "-"}</td>
                          <td className="border p-2">{tx.client?.noRekening || "-"}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rekap">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Rekap By Amount - Tahun {selectedYear}</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                {(() => {
                  const { recap, vehicleTypes } = getRekapByAmount();
                  const sortedMonths = Object.keys(recap).map(Number).sort((a, b) => a - b);
                  const grandTotal: Record<string, number> = {};
                  
                  return (
                    <table className="w-full text-xs border-collapse" data-testid="table-rekap-amount">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="border p-2 text-left">Kode Bulan</th>
                          {vehicleTypes.map((vt) => (
                            <th key={vt} className="border p-2 text-right">{vt}</th>
                          ))}
                          <th className="border p-2 text-right font-bold">Grand Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedMonths.map((month) => {
                          let rowTotal = 0;
                          return (
                            <tr key={month} className="hover:bg-muted/30">
                              <td className="border p-2 font-medium">{month}</td>
                              {vehicleTypes.map((vt) => {
                                const amount = recap[month]?.[vt] || 0;
                                rowTotal += amount;
                                grandTotal[vt] = (grandTotal[vt] || 0) + amount;
                                return (
                                  <td key={vt} className="border p-2 text-right">
                                    {formatCurrency(amount)}
                                  </td>
                                );
                              })}
                              <td className="border p-2 text-right font-bold">{formatCurrency(rowTotal)}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-muted/50 font-bold">
                          <td className="border p-2">Grand Total</td>
                          {vehicleTypes.map((vt) => (
                            <td key={vt} className="border p-2 text-right">
                              {formatCurrency(grandTotal[vt] || 0)}
                            </td>
                          ))}
                          <td className="border p-2 text-right">
                            {formatCurrency(Object.values(grandTotal).reduce((a, b) => a + b, 0))}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rekap By Unit - Tahun {selectedYear}</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                {(() => {
                  const { recap, vehicleTypes } = getRekapByUnit();
                  const sortedMonths = Object.keys(recap).map(Number).sort((a, b) => a - b);
                  const grandTotal: Record<string, number> = {};
                  
                  return (
                    <table className="w-full text-xs border-collapse" data-testid="table-rekap-unit">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="border p-2 text-left">Kode Bulan</th>
                          {vehicleTypes.map((vt) => (
                            <th key={vt} className="border p-2 text-right">{vt}</th>
                          ))}
                          <th className="border p-2 text-right font-bold">Grand Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedMonths.map((month) => {
                          let rowTotal = 0;
                          return (
                            <tr key={month} className="hover:bg-muted/30">
                              <td className="border p-2 font-medium">{month}</td>
                              {vehicleTypes.map((vt) => {
                                const count = recap[month]?.[vt] || 0;
                                rowTotal += count;
                                grandTotal[vt] = (grandTotal[vt] || 0) + count;
                                return (
                                  <td key={vt} className="border p-2 text-right">
                                    {count}
                                  </td>
                                );
                              })}
                              <td className="border p-2 text-right font-bold">{rowTotal}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-muted/50 font-bold">
                          <td className="border p-2">Grand Total</td>
                          {vehicleTypes.map((vt) => (
                            <td key={vt} className="border p-2 text-right">
                              {grandTotal[vt] || 0}
                            </td>
                          ))}
                          <td className="border p-2 text-right">
                            {Object.values(grandTotal).reduce((a, b) => a + b, 0)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rekap By Proses - Tahun {selectedYear}</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                {(() => {
                  const { recap, processes } = getRekapByProses();
                  const sortedMonths = Object.keys(recap).map(Number).sort((a, b) => a - b);
                  const grandTotal: Record<string, number> = {};
                  
                  return (
                    <table className="w-full text-xs border-collapse" data-testid="table-rekap-proses">
                      <thead>
                        <tr className="bg-muted/50">
                          <th className="border p-2 text-left">Kode Bulan</th>
                          {processes.map((proc) => (
                            <th key={proc} className="border p-2 text-right">{proc}</th>
                          ))}
                          <th className="border p-2 text-right font-bold">Grand Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedMonths.map((month) => {
                          let rowTotal = 0;
                          return (
                            <tr key={month} className="hover:bg-muted/30">
                              <td className="border p-2 font-medium">{month}</td>
                              {processes.map((proc) => {
                                const amount = recap[month]?.[proc] || 0;
                                rowTotal += amount;
                                grandTotal[proc] = (grandTotal[proc] || 0) + amount;
                                return (
                                  <td key={proc} className="border p-2 text-right">
                                    {formatCurrency(amount)}
                                  </td>
                                );
                              })}
                              <td className="border p-2 text-right font-bold">{formatCurrency(rowTotal)}</td>
                            </tr>
                          );
                        })}
                        <tr className="bg-muted/50 font-bold">
                          <td className="border p-2">Grand Total</td>
                          {processes.map((proc) => (
                            <td key={proc} className="border p-2 text-right">
                              {formatCurrency(grandTotal[proc] || 0)}
                            </td>
                          ))}
                          <td className="border p-2 text-right">
                            {formatCurrency(Object.values(grandTotal).reduce((a, b) => a + b, 0))}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <style>{`
        @media print {
          .print\\:hidden {
            display: none !important;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </Layout>
  );
}
