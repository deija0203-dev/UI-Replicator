import { Layout } from "@/components/layout/Layout";
import { useEligibleTransactionsForInvoice, useGenerateInvoice } from "@/hooks/use-invoices";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";

const generateInvoiceFormSchema = z.object({
  transactionId: z.string().min(1, "Pilih transaksi"),
  biayaJasaActual: z.coerce.number().min(0).optional().default(0),
  pajakActual: z.coerce.number().min(0).optional().default(0),
  swdkljActual: z.coerce.number().min(0).optional().default(0),
  tunggakanActual: z.coerce.number().min(0).optional().default(0),
  biayaTambahanActual: z.coerce.number().min(0).optional().default(0),
  pembayaranDiterima: z.coerce.number().min(0).optional().default(0),
});

type GenerateInvoiceForm = z.infer<typeof generateInvoiceFormSchema>;

export default function GenerateInvoice() {
  const [, setLocation] = useLocation();
  const { data: eligibleTransactions, isLoading } = useEligibleTransactionsForInvoice();
  const generateInvoiceMutation = useGenerateInvoice();
  const { toast } = useToast();

  const form = useForm<GenerateInvoiceForm>({
    resolver: zodResolver(generateInvoiceFormSchema),
    defaultValues: {
      transactionId: "",
      biayaJasaActual: 0,
      pajakActual: 0,
      swdkljActual: 0,
      tunggakanActual: 0,
      biayaTambahanActual: 0,
      pembayaranDiterima: 0,
    },
  });

  const selectedTx = eligibleTransactions?.find((t: any) => t.id === Number(form.watch("transactionId")));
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
        transactionId: Number(values.transactionId),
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

  return (
    <Layout>
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/invoices")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Generate Invoice</h1>
          <p className="text-muted-foreground mt-1">Buat invoice dari transaksi yang sudah dibayar.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-lg p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="transactionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pilih Transaksi</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger disabled={isLoading}>
                            <SelectValue placeholder="Pilih transaksi..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isLoading ? (
                            <div className="p-4 text-sm text-muted-foreground">Loading...</div>
                          ) : eligibleTransactions?.length === 0 ? (
                            <div className="p-4 text-sm text-muted-foreground">
                              Tidak ada transaksi yang eligible
                            </div>
                          ) : (
                            eligibleTransactions?.map((tx: any) => (
                              <SelectItem key={tx.id} value={String(tx.id)}>
                                {tx.noKwitansi} - {tx.snapshotNamaNasabah}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                            <Input type="number" placeholder="0" {...field} />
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
                            <Input type="number" placeholder="0" {...field} />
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
                            <Input type="number" placeholder="0" {...field} />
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
                            <Input type="number" placeholder="0" {...field} />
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
                            <Input type="number" placeholder="0" {...field} />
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
                    disabled={generateInvoiceMutation.isPending || !form.watch("transactionId")}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {generateInvoiceMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Generate Invoice
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/invoices")}
                    disabled={generateInvoiceMutation.isPending}
                  >
                    Batal
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>

        {selectedTx && (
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
        )}
      </div>
    </Layout>
  );
}
