import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function usePartnerReport(params?: { month?: string; status?: string }) {
  return useQuery({
    queryKey: [api.reports.partner.path, params],
    queryFn: async () => {
      const url = new URL(api.reports.partner.path, window.location.origin);
      if (params?.month) url.searchParams.append("month", params.month);
      if (params?.status) url.searchParams.append("status", params.status);
      
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch partner report");
      return await res.json();
    },
  });
}

export function useOperationalReport(params?: { year?: string; month?: string }) {
  return useQuery({
    queryKey: [api.reports.operational.path, params],
    queryFn: async () => {
      const url = new URL(api.reports.operational.path, window.location.origin);
      if (params?.year) url.searchParams.append("year", params.year);
      if (params?.month) url.searchParams.append("month", params.month);
      
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch operational report");
      return await res.json();
    },
  });
}
