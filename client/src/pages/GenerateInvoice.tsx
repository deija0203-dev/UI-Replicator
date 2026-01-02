import { Layout } from "@/components/layout/Layout";
import { useEligibleTransactionsForInvoice, useGenerateInvoice } from "@/hooks/use-invoices";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, FileText } from "lucide-react";
import { format } from "date-fns";

const generateInvoiceFormSchema = z.object({
  biayaJasaActual: z.coerce.number().min(0).optional().default(0),
  pajakActual: z.coerce.number().min(0).optional().default(0),
  swdkljActual: z.coerce.number().min(0).optional().default(0),
  tunggakanActual: z.coerce.number().min(0).optional().default(0),
  biayaTambahanActual: z.coerce.number().min(0).optional().default(0),
  pembayaranDiterima: z.coerce.number().min(0).optional().default(0),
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No Kwitansi</TableHead>
                <TableHead>Nasabah</TableHead>
                <TableHead>Jenis Proses</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total Akhir</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {eligibleTransactions?.map((tx: any) => (
                <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                  <TableCell className="font-mono">{tx.noKwitansi}</TableCell>
                  <TableCell>{tx.snapshotNamaNasabah}</TableCell>
                  <TableCell>{tx.snapshotNamaProses}</TableCell>
                  <TableCell>
                    {tx.tanggalDibayar
                      ? format(new Date(tx.tanggalDibayar), "dd/MM/yyyy")
                      : tx.tanggal
                      ? format(new Date(tx.tanggal), "dd/MM/yyyy")
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={tx.status === "DIBAYAR" ? "default" : "secondary"}>
                      {tx.status}
                    </Badge>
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
    defaultValues: {
      biayaJasaActual: 0,
      pajakActual: 0,
      swdkljActual: 0,
      tunggakanActual: 0,
      biayaTambahanActual: 0,
      pembayaranDiterima: 0,
    },
  });

  const totalCost =
    (form.watch("biayaJasaActual") || 0) +
    (form.watch("pajakActual") || 0) +
    (form.watch("swdkljActual") || 0) +
    (form.watch("tunggakanActual") || 0) +
    (form.watch("biayaTambahanActual") || 0);
  const pembayaranDiterima = form.watch("pembayaranDiterima") || 0;
  const sisa = totalCost - pembayaranDiterima;

  async function onSubmit(values: GenerateInvoiceForm) {
    try {
      await generateInvoiceMutation.mutateAsync({
        transactionId,
        biayaJasaActual: values.biayaJasaActual,
        pajakActual: values.pajakActual,
        swdkljActual: values.swdkljActual,
        tunggakanActual: values.tunggakanActual,
        biayaTambahanActual: values.biayaTambahanActual,
        pembayaranDiterima: values.pembayaranDiterima,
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
          <h1 className="text-3xl font-bold tracking-tight">Generate Invoice</h1>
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
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant={selectedTx.status === "DIBAYAR" ? "default" : "secondary"} className="ml-2">
                        {selectedTx.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4">Rincian Biaya Aktual</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="biayaJasaActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Biaya Jasa</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} data-testid="input-biaya-jasa" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pajakActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pajak</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} data-testid="input-pajak" />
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
                          <FormLabel>SWDKLJ</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} data-testid="input-swdklj" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="tunggakanActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tunggakan</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} data-testid="input-tunggakan" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="biayaTambahanActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Biaya Tambahan</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} data-testid="input-biaya-tambahan" />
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
                        <FormLabel>Pembayaran Diterima</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="Masukkan jumlah pembayaran" {...field} data-testid="input-pembayaran-diterima" />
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

        <div className="bg-card border border-border rounded-lg p-6 h-fit">
          <h3 className="font-semibold mb-4">Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">No Kwitansi:</span>
              <span className="font-mono">{selectedTx.noKwitansi}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nasabah:</span>
              <span>{selectedTx.snapshotNamaNasabah}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tanggal Dibayar:</span>
              <span>{selectedTx.tanggalDibayar ? format(new Date(selectedTx.tanggalDibayar), "dd/MM/yyyy") : "-"}</span>
            </div>
            <hr className="my-2" />
            <div className="flex justify-between font-semibold">
              <span>Total Biaya:</span>
              <span>Rp {totalCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-blue-600">
              <span>Pembayaran Diterima:</span>
              <span>Rp {pembayaranDiterima.toLocaleString()}</span>
            </div>
            <div className={`flex justify-between font-semibold ${sisa > 0 ? "text-orange-600" : "text-green-600"}`}>
              <span>{sisa > 0 ? "Sisa/Kurang:" : "Lebih:"}</span>
              <span>Rp {Math.abs(sisa).toLocaleString()}</span>
            </div>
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
