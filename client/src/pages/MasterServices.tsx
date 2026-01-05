import { Layout } from "@/components/layout/Layout";
import { useServices, useCreateService, useDeleteService } from "@/hooks/use-services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FilterBar } from "@/components/ui/FilterBar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertServiceSchema, type InsertService } from "@shared/schema";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function MasterServices() {
  const { data: services, isLoading } = useServices();
  const createMutation = useCreateService();
  const deleteMutation = useDeleteService();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  
  const filteredServices = services?.filter(s => 
    s.namaProses.toLowerCase().includes(search.toLowerCase()) ||
    (s.keterangan && s.keterangan.toLowerCase().includes(search.toLowerCase()))
  );

  const form = useForm<InsertService>({
    resolver: zodResolver(insertServiceSchema),
    defaultValues: {
      namaProses: "",
      hargaDefault: 0,
      keterangan: "",
    },
  });

  const onSubmit = async (data: InsertService) => {
    try {
      await createMutation.mutateAsync(data);
      setOpen(false);
      form.reset();
      toast({ title: "Success", description: "Jasa berhasil ditambahkan" });
    } catch (error) {
      toast({ title: "Error", description: "Gagal menambahkan jasa", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus jasa ini?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Master Jasa</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Tambah Jasa
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Jasa Baru</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="namaProses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Proses</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hargaDefault"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Harga Default (Rp)</FormLabel>
                      <FormControl>
                        <Input type="number" value={field.value ?? 0} onChange={(e) => field.onChange(Number(e.target.value))} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="keterangan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Keterangan</FormLabel>
                      <FormControl><Input {...field} value={field.value ?? ""} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  Simpan
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-4">
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari nama proses atau keterangan..."
        />
      </div>

      <div className="border rounded-lg bg-card overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[500px]">
          <thead className="bg-muted/30 border-b">
            <tr>
              <th className="p-4 font-medium">Nama Proses</th>
              <th className="p-4 font-medium">Harga Default</th>
              <th className="p-4 font-medium">Keterangan</th>
              <th className="p-4 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={4} className="p-8 text-center">Loading...</td></tr>
            ) : filteredServices?.map((service) => (
              <tr key={service.id} className="border-b hover:bg-muted/50">
                <td className="p-4 font-medium">{service.namaProses}</td>
                <td className="p-4 text-primary font-mono">Rp {service.hargaDefault?.toLocaleString()}</td>
                <td className="p-4 text-muted-foreground">{service.keterangan || "-"}</td>
                <td className="p-4 text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(service.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
