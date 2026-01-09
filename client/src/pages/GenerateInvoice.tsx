import { Layout } from "@/components/layout/Layout";
import { useEligibleTransactionsForInvoice, useGenerateInvoice } from "@/hooks/use-invoices";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, FileText } from "lucide-react";
import { format } from "date-fns";
import { useEffect } from "react";
import { parseCurrency } from "@/lib/utils";

const generateInvoiceFormSchema = z.object({
  bpkbActual: z.coerce.number().min(0).optional(),
  pkbActual: z.coerce.number().min(0).optional(),
  swdkljActual: z.coerce.number().min(0).optional(),
  dendaActual: z.coerce.number().min(0).optional(),
  admSTNKActual: z.coerce.number().min(0).optional(),
  admTNKBActual: z.coerce.number().min(0).optional(),
  pnbpNopolPilihanActual: z.coerce.number().min(0).optional(),
  pajakTerlambatActual: z.coerce.number().min(0).optional(),
  biayaProsesActual: z.coerce.number().min(0).optional(),
  biayaLainnyaActual: z.coerce.number().min(0).optional(),
  kertasGesek: z.coerce.number().min(0).optional(),
  legalitirCF: z.coerce.number().min(0).optional(),
  jasaBCC: z.coerce.number().min(0).optional(),
  pembayaranDiterima: z.coerce.number().min(0).optional(),
  dokumenKTP: z.enum(["ASLI", "FC"]).optional(),
  dokumenBPKB: z.enum(["ASLI", "FC"]).optional(),
  dokumenSTNK: z.enum(["ASLI", "FC"]).optional(),
});

type GenerateInvoiceForm = z.infer<typeof generateInvoiceFormSchema>;

function EligibleTransactionsList() {
  const [, setLocation] = useLocation();
  const { data: eligibleTransactions, isLoading } = useEligibleTransactionsForInvoice();

  return (
    <Layout>
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/invoices")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Generate Invoice</h1>
          <p className="text-muted-foreground mt-1">Pilih transaksi untuk membuat invoice.</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg">
        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : eligibleTransactions?.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            Tidak ada transaksi yang eligible untuk generate invoice.
            <br />
            <span className="text-sm">Transaksi harus berstatus DITERBITKAN atau DIBAYAR dan belum memiliki invoice.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead>No Kwitansi</TableHead>
                <TableHead>Nasabah</TableHead>
                <TableHead>Jenis Proses</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>No Polisi</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">DP</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {eligibleTransactions?.map((tx: any) => (
                <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                  <TableCell className="font-mono">{tx.noKwitansi}</TableCell>
                  <TableCell>{tx.snapshotNamaNasabah}</TableCell>
                  <TableCell>{tx.service?.namaProses || "-"}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{tx.keterangan || "-"}</TableCell>
                  <TableCell className="font-mono">{tx.noPolisi}</TableCell>
                  <TableCell>
                    <Badge variant={tx.status === "DIBAYAR" ? "default" : "secondary"}>
                      {tx.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    Rp {(tx.dpAmount || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    Rp {(tx.totalAkhir || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      size="sm"
                      onClick={() => setLocation(`/invoices/generate/${tx.id}`)}
                      data-testid={`button-generate-invoice-${tx.id}`}
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      Generate
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        )}
      </div>
    </Layout>
  );
}

function GenerateInvoiceForm({ transactionId }: { transactionId: number }) {
  const [, setLocation] = useLocation();
  const { data: eligibleTransactions, isLoading: isLoadingTx } = useEligibleTransactionsForInvoice();
  const generateInvoiceMutation = useGenerateInvoice();
  const { toast } = useToast();

  const selectedTx = eligibleTransactions?.find((t: any) => t.id === transactionId);

  const form = useForm<GenerateInvoiceForm>({
    resolver: zodResolver(generateInvoiceFormSchema),
    defaultValues: {},
  });

  useEffect(() => {
    if (selectedTx) {
      form.reset({
        bpkbActual: selectedTx.bbnkb || undefined,
        pkbActual: selectedTx.pkbPokok || undefined,
        swdkljActual: selectedTx.swdklljPokok || undefined,
        dendaActual: (selectedTx.pkbDenda || 0) + (selectedTx.swdklljDenda || 0) || undefined,
        admSTNKActual: selectedTx.admSTNK || undefined,
        admTNKBActual: selectedTx.admTNKB || undefined,
        pnbpNopolPilihanActual: selectedTx.pnbpNopolPilihan || undefined,
        pajakTerlambatActual: selectedTx.pajakTerlambatNominal || undefined,
        biayaProsesActual: selectedTx.biayaProses || undefined,
        biayaLainnyaActual: selectedTx.biayaLainnya || undefined,
        kertasGesek: undefined,
        legalitirCF: undefined,
        jasaBCC: selectedTx.biayaJasa || undefined,
        pembayaranDiterima: selectedTx.dpAmount || undefined,
        dokumenKTP: undefined,
        dokumenBPKB: undefined,
        dokumenSTNK: undefined,
      });
    }
  }, [selectedTx, form]);

  // Estimasi dari transaksi
  const totalEstimasi = selectedTx?.totalAkhir || 0;
  
  // Total realisasi (aktual dari form)
  const totalRealisasi =
    parseCurrency(form.watch("bpkbActual")) +
    parseCurrency(form.watch("pkbActual")) +
    parseCurrency(form.watch("swdkljActual")) +
    parseCurrency(form.watch("dendaActual")) +
    parseCurrency(form.watch("admSTNKActual")) +
    parseCurrency(form.watch("admTNKBActual")) +
    parseCurrency(form.watch("pnbpNopolPilihanActual")) +
    parseCurrency(form.watch("pajakTerlambatActual")) +
    parseCurrency(form.watch("biayaProsesActual")) +
    parseCurrency(form.watch("biayaLainnyaActual")) +
    parseCurrency(form.watch("kertasGesek")) +
    parseCurrency(form.watch("legalitirCF")) +
    parseCurrency(form.watch("jasaBCC"));
  const pembayaranDiterima = parseCurrency(form.watch("pembayaranDiterima"));
  const sisa = totalRealisasi - pembayaranDiterima;
  
  // Selisih antara realisasi dan estimasi
  const selisih = totalRealisasi - totalEstimasi;
  const selisihType = selisih > 0 ? "KURANG_BAYAR" : selisih < 0 ? "LEBIH_BAYAR" : "LUNAS";

  async function onSubmit(values: GenerateInvoiceForm) {
    try {
      await generateInvoiceMutation.mutateAsync({
        transactionId,
        bpkbActual: values.bpkbActual,
        pkbActual: values.pkbActual,
        swdkljActual: values.swdkljActual,
        dendaActual: values.dendaActual,
        admSTNKActual: values.admSTNKActual,
        admTNKBActual: values.admTNKBActual,
        pnbpNopolPilihanActual: values.pnbpNopolPilihanActual,
        pajakTerlambatActual: values.pajakTerlambatActual,
        biayaProsesActual: values.biayaProsesActual,
        biayaLainnyaActual: values.biayaLainnyaActual,
        kertasGesek: values.kertasGesek,
        legalitirCF: values.legalitirCF,
        jasaBCC: values.jasaBCC,
        pembayaranDiterima: values.pembayaranDiterima,
        dokumenKTP: values.dokumenKTP,
        dokumenBPKB: values.dokumenBPKB,
        dokumenSTNK: values.dokumenSTNK,
      });
      toast({
        title: "Success",
        description: "Invoice berhasil digenerate.",
      });
      setLocation("/invoices");
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal generate invoice. Coba lagi.",
        variant: "destructive",
      });
    }
  }

  if (isLoadingTx) {
    return (
      <Layout>
        <div className="flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (!selectedTx) {
    return (
      <Layout>
        <div className="flex items-center gap-2 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/invoices/generate")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Transaksi Tidak Ditemukan</h1>
            <p className="text-muted-foreground mt-1">Transaksi tidak eligible atau sudah memiliki invoice.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/invoices/generate")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Generate Invoice (Tanda Terima)</h1>
          <p className="text-muted-foreground mt-1">
            {selectedTx.noKwitansi} - {selectedTx.snapshotNamaNasabah}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-lg p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <h3 className="font-semibold mb-3">Detail Transaksi</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">No Kwitansi:</span>
                      <span className="ml-2 font-mono">{selectedTx.noKwitansi}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Nasabah:</span>
                      <span className="ml-2">{selectedTx.snapshotNamaNasabah}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Jenis Proses:</span>
                      <span className="ml-2">{selectedTx.snapshotNamaProses}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">No Polisi:</span>
                      <span className="ml-2 font-mono">{selectedTx.noPolisi}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Merk/Tipe:</span>
                      <span className="ml-2">{selectedTx.merkTahun}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Jenis Kendaraan:</span>
                      <span className="ml-2">{selectedTx.jenisKendaraan}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4">Estimasi Biaya</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="bpkbActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>BPKB</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-bpkb" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pkbActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>PKB</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-pkb" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="swdkljActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SWDKLLJ</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-swdkllj" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dendaActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Denda</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-denda" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="admSTNKActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ADM STNK</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-adm-stnk" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="admTNKBActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ADM TNKB</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-adm-tnkb" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pnbpNopolPilihanActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>PNBP Nopol Pilihan</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-pnbp-nopol" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pajakTerlambatActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pajak Terlambat</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-pajak-terlambat" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="biayaProsesActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Biaya Proses</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-biaya-proses" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="biayaLainnyaActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Biaya Lainnya</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-biaya-lainnya" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="kertasGesek"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kertas Gesek</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-kertas-gesek" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="legalitirCF"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Legalitir CF</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-legalitir" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="jasaBCC"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Jasa BCC</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="Masukkan nominal" {...field} data-testid="input-jasa-bcc" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4">Dokumen</h3>
                  <div className="grid grid-cols-3 gap-6">
                    <FormField
                      control={form.control}
                      name="dokumenKTP"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>KTP</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="ASLI" id="ktp-asli" data-testid="radio-ktp-asli" />
                                <label htmlFor="ktp-asli" className="text-sm">Asli</label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="FC" id="ktp-fc" data-testid="radio-ktp-fc" />
                                <label htmlFor="ktp-fc" className="text-sm">FC</label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dokumenBPKB"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>BPKB</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="ASLI" id="bpkb-asli" data-testid="radio-bpkb-asli" />
                                <label htmlFor="bpkb-asli" className="text-sm">Asli</label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="FC" id="bpkb-fc" data-testid="radio-bpkb-fc" />
                                <label htmlFor="bpkb-fc" className="text-sm">FC</label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dokumenSTNK"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>STNK</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="ASLI" id="stnk-asli" data-testid="radio-stnk-asli" />
                                <label htmlFor="stnk-asli" className="text-sm">Asli</label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="FC" id="stnk-fc" data-testid="radio-stnk-fc" />
                                <label htmlFor="stnk-fc" className="text-sm">FC</label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4">Pembayaran</h3>
                  <FormField
                    control={form.control}
                    name="pembayaranDiterima"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Uang Muka</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="Masukkan jumlah uang muka" {...field} data-testid="input-uang-muka" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    disabled={generateInvoiceMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                    data-testid="button-submit-invoice"
                  >
                    {generateInvoiceMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Generate Invoice
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/invoices/generate")}
                    disabled={generateInvoiceMutation.isPending}
                    data-testid="button-cancel"
                  >
                    Batal
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>

        <div className="space-y-4">
          {/* Estimasi dari Transaksi */}
          <div className="bg-muted/50 border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-3 text-sm text-muted-foreground">Estimasi dari Transaksi</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">BBNKB:</span>
                <span className="font-mono">Rp {(selectedTx?.bbnkb || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PKB Pokok:</span>
                <span className="font-mono">Rp {(selectedTx?.pkbPokok || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">SWDKLLJ Pokok:</span>
                <span className="font-mono">Rp {(selectedTx?.swdklljPokok || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PKB Denda:</span>
                <span className="font-mono">Rp {(selectedTx?.pkbDenda || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">SWDKLLJ Denda:</span>
                <span className="font-mono">Rp {(selectedTx?.swdklljDenda || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ADM STNK:</span>
                <span className="font-mono">Rp {(selectedTx?.admSTNK || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ADM TNKB:</span>
                <span className="font-mono">Rp {(selectedTx?.admTNKB || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PNBP Nopol:</span>
                <span className="font-mono">Rp {(selectedTx?.pnbpNopolPilihan || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pajak Terlambat:</span>
                <span className="font-mono">Rp {(selectedTx?.pajakTerlambatNominal || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Biaya Proses:</span>
                <span className="font-mono">Rp {(selectedTx?.biayaProses || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Biaya Jasa:</span>
                <span className="font-mono">Rp {(selectedTx?.biayaJasa || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Biaya Lainnya:</span>
                <span className="font-mono">Rp {(selectedTx?.biayaLainnya || 0).toLocaleString()}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Total Estimasi:</span>
                <span className="font-mono">Rp {totalEstimasi.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-blue-600">
                <span>DP Diterima:</span>
                <span className="font-mono">Rp {(selectedTx?.dpAmount || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Summary Realisasi */}
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-3">Realisasi Invoice</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">BPKB:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("bpkbActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PKB:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("pkbActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">SWDKLLJ:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("swdkljActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Denda:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("dendaActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ADM STNK:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("admSTNKActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ADM TNKB:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("admTNKBActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PNBP Nopol:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("pnbpNopolPilihanActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pajak Terlambat:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("pajakTerlambatActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Biaya Proses:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("biayaProsesActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Biaya Lainnya:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("biayaLainnyaActual")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Kertas Gesek:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("kertasGesek")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Legalitir CF:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("legalitirCF")).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Jasa BCC:</span>
                <span className="font-mono">Rp {parseCurrency(form.watch("jasaBCC")).toLocaleString()}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold">
                <span>Total Realisasi:</span>
                <span className="font-mono">Rp {totalRealisasi.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-blue-600">
                <span>Pembayaran:</span>
                <span className="font-mono">Rp {pembayaranDiterima.toLocaleString()}</span>
              </div>
              <div className={`flex justify-between font-semibold ${sisa > 0 ? "text-orange-600" : "text-green-600"}`}>
                <span>Sisa Bayar:</span>
                <span className="font-mono">Rp {sisa.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Selisih Card */}
          <div className={`border rounded-lg p-4 ${
            selisihType === "KURANG_BAYAR" 
              ? "bg-orange-50 border-orange-200 dark:bg-orange-950/20 dark:border-orange-800" 
              : selisihType === "LEBIH_BAYAR"
              ? "bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800"
              : "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800"
          }`}>
            <h3 className="font-semibold mb-3">Selisih Biaya</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Total Estimasi:</span>
                <span className="font-mono">Rp {totalEstimasi.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Realisasi:</span>
                <span className="font-mono">Rp {totalRealisasi.toLocaleString()}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold text-base">
                <span>Selisih:</span>
                <span className={`font-mono ${
                  selisihType === "KURANG_BAYAR" 
                    ? "text-orange-600" 
                    : selisihType === "LEBIH_BAYAR"
                    ? "text-blue-600"
                    : "text-green-600"
                }`}>
                  {selisih > 0 ? "+" : ""}{selisih.toLocaleString()}
                </span>
              </div>
              <div className="mt-2">
                <Badge 
                  variant={selisihType === "LUNAS" ? "default" : "secondary"}
                  className={
                    selisihType === "KURANG_BAYAR" 
                      ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200" 
                      : selisihType === "LEBIH_BAYAR"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                      : ""
                  }
                  data-testid="badge-selisih-type"
                >
                  {selisihType === "KURANG_BAYAR" 
                    ? "Kurang Bayar (Nasabah harus tambah bayar)" 
                    : selisihType === "LEBIH_BAYAR"
                    ? "Lebih Bayar (Dikembalikan ke nasabah)"
                    : "Lunas (Tidak ada selisih)"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Dokumen */}
          <div className="text-xs text-muted-foreground p-2">
            <p>Dokumen: KTP {form.watch("dokumenKTP") || "-"}, BPKB {form.watch("dokumenBPKB") || "-"}, STNK {form.watch("dokumenSTNK") || "-"}</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default function GenerateInvoice() {
  const params = useParams<{ id?: string }>();
  const transactionId = params.id ? Number(params.id) : null;

  if (transactionId) {
    return <GenerateInvoiceForm transactionId={transactionId} />;
  }

  return <EligibleTransactionsList />;
}
