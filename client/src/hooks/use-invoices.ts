import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

interface InvoiceQueryParams {
  search?: string;
  status?: string;
}

export function useInvoices(params?: InvoiceQueryParams) {
  return useQuery({
    queryKey: [api.invoices.list.path, params],
    queryFn: async () => {
      const url = new URL(api.invoices.list.path, window.location.origin);
      if (params?.search) url.searchParams.append("search", params.search);
      if (params?.status && params.status !== "all") url.searchParams.append("status", params.status);
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch invoices");
      return res.json();
    },
  });
}

export function useInvoice(id: number) {
  return useQuery({
    queryKey: [api.invoices.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.invoices.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch invoice");
      return res.json();
    },
  });
}

export function useEligibleTransactionsForInvoice() {
  return useQuery({
    queryKey: ["/api/invoices/eligible"],
    queryFn: async () => {
      const res = await fetch("/api/invoices/eligible");
      if (!res.ok) throw new Error("Failed to fetch eligible transactions");
      return res.json();
    },
  });
}

export function useGenerateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      transactionId: number;
      bpkbActual?: number;
      pkbActual?: number;
      swdkljActual?: number;
      dendaActual?: number;
      admSTNKActual?: number;
      admTNKBActual?: number;
      pnbpNopolPilihanActual?: number;
      pajakTerlambatActual?: number;
      biayaProsesActual?: number;
      biayaLainnyaActual?: number;
      kertasGesek?: number;
      legalitirCF?: number;
      jasaBCC?: number;
      pembayaranDiterima?: number;
      dokumenKTP?: string;
      dokumenBPKB?: string;
      dokumenSTNK?: string;
    }) => {
      const res = await fetch(api.invoices.generate.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to generate invoice");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.invoices.list.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices/eligible"] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.summary.path] });
    },
  });
}

export function useSettleInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { id: number; keterangan?: string }) => {
      const res = await fetch(`/api/invoices/${data.id}/settle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keterangan: data.keterangan }),
      });
      if (!res.ok) throw new Error("Failed to settle invoice");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.invoices.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.summary.path] });
    },
  });
}
