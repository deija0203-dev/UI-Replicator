import { Layout } from "@/components/layout/Layout";
import { useClients, useCreateClient, useDeleteClient } from "@/hooks/use-clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { insertClientSchema, type InsertClient } from "@shared/schema";
import { Plus, Trash2, Search } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function MasterClients() {
  const { data: clients, isLoading } = useClients();
  const createMutation = useCreateClient();
  const deleteMutation = useDeleteClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const form = useForm<InsertClient>({
    resolver: zodResolver(insertClientSchema),
    defaultValues: {
      namaNasabah: "",
      namaSTNK: "",
      alamat: "",
      noRekening: "",
    },
  });

  const onSubmit = async (data: InsertClient) => {
    try {
      await createMutation.mutateAsync(data);
      setOpen(false);
      form.reset();
      toast({ title: "Success", description: "Nasabah berhasil ditambahkan" });
    } catch (error) {
      toast({ title: "Error", description: "Gagal menambahkan nasabah", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus nasabah ini?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const filteredClients = clients?.filter(c => 
    c.namaNasabah.toLowerCase().includes(search.toLowerCase()) ||
    c.namaSTNK.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Master Nasabah</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Tambah Nasabah
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Nasabah Baru</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="namaNasabah"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Nasabah</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="namaSTNK"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama di STNK</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="alamat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Alamat</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="noRekening"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>No Rekening</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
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

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Cari nama..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="border rounded-lg bg-card">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/30 border-b">
            <tr>
              <th className="p-4 font-medium">Nama Nasabah</th>
              <th className="p-4 font-medium">Nama STNK</th>
              <th className="p-4 font-medium">Alamat</th>
              <th className="p-4 font-medium">No Rekening</th>
              <th className="p-4 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr>
            ) : filteredClients?.map((client) => (
              <tr key={client.id} className="border-b hover:bg-muted/50">
                <td className="p-4 font-medium">{client.namaNasabah}</td>
                <td className="p-4">{client.namaSTNK}</td>
                <td className="p-4 text-muted-foreground">{client.alamat}</td>
                <td className="p-4 font-mono">{client.noRekening}</td>
                <td className="p-4 text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(client.id)}>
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
