import { Layout } from "@/components/layout/Layout";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTransactionSchema, type InsertTransaction } from "@shared/schema";
import { z } from "zod";
import { useCreateTransaction } from "@/hooks/use-transactions";
import { useClients } from "@/hooks/use-clients";
import { useServices } from "@/hooks/use-services";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function CreateTransaction() {
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const createMutation = useCreateTransaction();
  const { data: clients } = useClients();
  const { data: services } = useServices();
  const [openClient, setOpenClient] = useState(false);
  const [openService, setOpenService] = useState(false);

  const formSchema = insertTransactionSchema.extend({
    clientId: z.number({ required_error: "Nasabah harus dipilih" }),
    serviceId: z.number({ required_error: "Jenis jasa harus dipilih" }),
    noKontrak: z.string().min(1, "No Kontrak harus diisi"),
    noPolisi: z.string().min(1, "No Polisi harus diisi"),
    merkTahun: z.string().min(1, "Merk/Tahun harus diisi"),
    noBPKB: z.string().min(1, "No BPKB harus diisi"),
    noMesin: z.string().min(1, "No Mesin harus diisi"),
    noRangka: z.string().min(1, "No Rangka harus diisi"),
    bbnkb: z.number({ required_error: "BBNKB harus diisi" }).min(0, "Masukkan angka"),
    pkbPokok: z.number({ required_error: "PKB Pokok harus diisi" }).min(0, "Masukkan angka"),
    pkbDenda: z.number({ required_error: "PKB Denda harus diisi" }).min(0, "Masukkan angka"),
    swdklljPokok: z.number({ required_error: "SWDKLLJ Pokok harus diisi" }).min(0, "Masukkan angka"),
    swdklljDenda: z.number({ required_error: "SWDKLLJ Denda harus diisi" }).min(0, "Masukkan angka"),
    admSTNK: z.number({ required_error: "ADM STNK harus diisi" }).min(0, "Masukkan angka"),
    admTNKB: z.number({ required_error: "ADM TNKB harus diisi" }).min(0, "Masukkan angka"),
    pnbpNopolPilihan: z.number({ required_error: "PNBP Nopol harus diisi" }).min(0, "Masukkan angka"),
    pajakTerlambatNominal: z.number({ required_error: "Pajak Terlambat harus diisi" }).min(0, "Masukkan angka"),
    biayaProses: z.number({ required_error: "Biaya Proses harus diisi" }).min(0, "Masukkan angka"),
    biayaJasa: z.number({ required_error: "Biaya Jasa harus diisi" }).min(0, "Masukkan angka"),
    biayaLainnya: z.number({ required_error: "Biaya Lainnya harus diisi" }).min(0, "Masukkan angka"),
  });

  const form = useForm<InsertTransaction>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      jenisKwitansi: "ADR",
      tempatPembuatan: "Jakarta",
      metode: "TRANSFER",
      jenisKendaraan: "MOTOR",
      pembulatan: 0,
      totalEstimasi: 0,
      totalAkhir: 0,
    },
  });

  // Watch for calculation changes
  const watchedValues = useWatch({
    control: form.control,
    name: [
      "bbnkb", "pkbPokok", "pkbDenda", "swdklljPokok", "swdklljDenda",
      "admSTNK", "admTNKB", "pnbpNopolPilihan", "pajakTerlambatNominal",
      "biayaProses", "biayaJasa", "biayaLainnya", "pembulatan"
    ]
  });

  useEffect(() => {
    const values = form.getValues();
    const subtotal = 
      (Number(values.bbnkb) || 0) +
      (Number(values.pkbPokok) || 0) +
      (Number(values.pkbDenda) || 0) +
      (Number(values.swdklljPokok) || 0) +
      (Number(values.swdklljDenda) || 0) +
      (Number(values.admSTNK) || 0) +
      (Number(values.admTNKB) || 0) +
      (Number(values.pnbpNopolPilihan) || 0) +
      (Number(values.pajakTerlambatNominal) || 0) +
      (Number(values.biayaProses) || 0) +
      (Number(values.biayaJasa) || 0) +
      (Number(values.biayaLainnya) || 0);

    const total = subtotal + (Number(values.pembulatan) || 0);

    form.setValue("totalEstimasi", subtotal);
    form.setValue("totalAkhir", total);
  }, [watchedValues, form]);

  const onSubmit = async (data: InsertTransaction) => {
    try {
      await createMutation.mutateAsync(data);
      toast({
        title: "Success",
        description: "Transaction created successfully",
      });
      setLocation("/transactions");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create transaction",
        variant: "destructive",
      });
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Buat Transaksi Baru</h1>
          <p className="text-muted-foreground mt-1">Isi formulir lengkap untuk membuat transaksi baru.</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Client & Vehicle Data */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Section 1: Client Data */}
              <Card className="shadow-sm">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold mb-4 text-primary">Data Nasabah & Kwitansi</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="jenisKwitansi"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Jenis Kwitansi</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Pilih jenis" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="ADR">Adira</SelectItem>
                              <SelectItem value="TWP">WP</SelectItem>
                              <SelectItem value="KPR">Koperasi</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="clientId"
                      render={({ field }) => (
                        <FormItem className="flex flex-col mt-2.5">
                          <FormLabel>Cari Nasabah</FormLabel>
                          <Popover open={openClient} onOpenChange={setOpenClient}>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className={cn(
                                    "w-full justify-between",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value
                                    ? clients?.find((c) => c.id === field.value)?.namaNasabah
                                    : "Pilih nasabah..."}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[300px] p-0">
                              <Command>
                                <CommandInput placeholder="Cari nama nasabah..." />
                                <CommandList>
                                  <CommandEmpty>Nasabah tidak ditemukan.</CommandEmpty>
                                  <CommandGroup>
                                    {clients?.map((client) => (
                                      <CommandItem
                                        value={client.namaNasabah}
                                        key={client.id}
                                        onSelect={() => {
                                          form.setValue("clientId", client.id);
                                          form.setValue("snapshotNamaNasabah", client.namaNasabah);
                                          setOpenClient(false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            client.id === field.value
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {client.namaNasabah}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="tempatPembuatan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tempat Pembuatan</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Section 2: Vehicle Data */}
              <Card className="shadow-sm">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold mb-4 text-primary">Data Kendaraan</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="noPolisi"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>No Polisi</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="B 1234 XXX" className="uppercase" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="jenisKendaraan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Jenis Kendaraan</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Pilih jenis" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="MOTOR">MOTOR</SelectItem>
                              <SelectItem value="MOBIL">MOBIL</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="merkTahun"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Merk / Tahun</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Honda Vario / 2022" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="noKontrak"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>No Kontrak</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="noRangka"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>No Rangka</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="noMesin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>No Mesin</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="noBPKB"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>No BPKB</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Section 3: Service Process */}
              <Card className="shadow-sm">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold mb-4 text-primary">Data Proses</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="serviceId"
                      render={({ field }) => (
                        <FormItem className="flex flex-col mt-2.5">
                          <FormLabel>Jenis Jasa</FormLabel>
                          <Popover open={openService} onOpenChange={setOpenService}>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className={cn(
                                    "w-full justify-between",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value
                                    ? services?.find((s) => s.id === field.value)?.namaProses
                                    : "Pilih jasa..."}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[300px] p-0">
                              <Command>
                                <CommandInput placeholder="Cari jasa..." />
                                <CommandList>
                                  <CommandEmpty>Jasa tidak ditemukan.</CommandEmpty>
                                  <CommandGroup>
                                    {services?.map((service) => (
                                      <CommandItem
                                        value={service.namaProses}
                                        key={service.id}
                                        onSelect={() => {
                                          form.setValue("serviceId", service.id);
                                          form.setValue("biayaJasa", service.hargaDefault || 0);
                                          form.setValue("biayaProses", service.hargaDefault || 0);
                                          setOpenService(false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            service.id === field.value
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        {service.namaProses}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="spgCroWp"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SPG / CRO / WP</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value ?? ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-4">
                    <FormField
                      control={form.control}
                      name="keterangan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Keterangan Tambahan</FormLabel>
                          <FormControl>
                            <Textarea {...field} value={field.value ?? ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Calculations */}
            <div className="space-y-6">
              <Card className="shadow-lg border-primary/20 bg-primary/5 sticky top-4">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold mb-4 text-primary flex items-center gap-2">
                    Estimasi Biaya
                  </h3>
                  
                  <div className="space-y-3">
                    {[
                      { name: "bbnkb", label: "BBNKB" },
                      { name: "pkbPokok", label: "PKB Pokok" },
                      { name: "pkbDenda", label: "PKB Denda" },
                      { name: "swdklljPokok", label: "SWDKLLJ Pokok" },
                      { name: "swdklljDenda", label: "SWDKLLJ Denda" },
                      { name: "admSTNK", label: "ADM STNK" },
                      { name: "admTNKB", label: "ADM TNKB" },
                      { name: "pnbpNopolPilihan", label: "PNBP Nopol" },
                      { name: "pajakTerlambatNominal", label: "Pajak Terlambat" },
                      { name: "biayaProses", label: "Biaya Proses" },
                      { name: "biayaJasa", label: "Biaya Jasa" },
                      { name: "biayaLainnya", label: "Biaya Lainnya" },
                    ].map((item) => (
                      <FormField
                        key={item.name}
                        control={form.control}
                        name={item.name as any}
                        render={({ field }) => (
                          <FormItem className="grid grid-cols-3 items-center gap-2 space-y-0">
                            <FormLabel className="text-xs font-medium text-muted-foreground col-span-1">{item.label}</FormLabel>
                            <FormControl className="col-span-2">
                              <Input 
                                type="number" 
                                {...field}
                                value={field.value ?? ""}
                                placeholder="Masukkan angka"
                                className="h-8 text-right font-mono [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  field.onChange(val === "" ? undefined : Number(val));
                                }}
                              />
                            </FormControl>
                            <FormMessage className="col-span-3 text-right" />
                          </FormItem>
                        )}
                      />
                    ))}
                    
                    <Separator className="my-4" />
                    
                    <FormField
                      control={form.control}
                      name="totalEstimasi"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-3 items-center gap-2 space-y-0">
                          <FormLabel className="font-bold col-span-1">Total Est.</FormLabel>
                          <FormControl className="col-span-2">
                            <Input {...field} value={field.value ?? 0} disabled className="h-9 bg-muted/50 text-right font-mono font-bold" />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pembulatan"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-3 items-center gap-2 space-y-0">
                          <FormLabel className="font-medium text-muted-foreground col-span-1">Pembulatan</FormLabel>
                          <FormControl className="col-span-2">
                            <Input 
                              type="number" 
                              {...field}
                              value={field.value ?? ""}
                              placeholder="0"
                              className="h-8 text-right font-mono [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              onChange={(e) => {
                                const val = e.target.value;
                                field.onChange(val === "" ? 0 : Number(val));
                              }}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <div className="bg-primary/10 p-3 rounded-lg mt-4">
                      <FormField
                        control={form.control}
                        name="totalAkhir"
                        render={({ field }) => (
                          <FormItem className="space-y-1">
                            <FormLabel className="font-bold text-primary block text-center uppercase text-xs tracking-wider">Total Akhir</FormLabel>
                            <FormControl>
                              <div className="text-2xl font-bold text-center text-primary font-mono">
                                Rp {Number(field.value).toLocaleString()}
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <Button type="submit" className="w-full shadow-lg" disabled={createMutation.isPending}>
                      {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Simpan & Terbitkan
                    </Button>
                    <Button type="button" variant="outline" className="w-full" onClick={() => setLocation("/transactions")}>
                      Batal
                    </Button>
                  </div>

                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </Form>
    </Layout>
  );
}
