
import { z } from 'zod';
import { insertClientSchema, insertServiceSchema, insertTransactionSchema, insertInvoiceSchema, clients, services, transactions, invoices } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// Custom schemas for specific operations
export const bulkPaymentSchema = z.object({
  ids: z.array(z.number()),
  action: z.enum(["mark_paid", "unmark_paid"]),
  tanggalDibayar: z.string().optional(),
  metode: z.enum(["TRANSFER", "CASH"]).optional(),
  dpAmount: z.number().optional(),
});

export const generateInvoiceSchema = z.object({
  transactionId: z.number(),
  bpkbActual: z.number().optional(),
  pkbActual: z.number().optional(),
  swdkljActual: z.number().optional(),
  dendaActual: z.number().optional(),
  admSTNKActual: z.number().optional(),
  admTNKBActual: z.number().optional(),
  pnbpNopolPilihanActual: z.number().optional(),
  pajakTerlambatActual: z.number().optional(),
  biayaProsesActual: z.number().optional(),
  biayaLainnyaActual: z.number().optional(),
  kertasGesek: z.number().optional(),
  legalitirCF: z.number().optional(),
  jasaBCC: z.number().optional(),
  pembayaranDiterima: z.number().optional(),
  dokumenKTP: z.enum(["ASLI", "FC"]).optional(),
  dokumenBPKB: z.enum(["ASLI", "FC"]).optional(),
  dokumenSTNK: z.enum(["ASLI", "FC"]).optional(),
});

export const api = {
  dashboard: {
    summary: {
      method: 'GET' as const,
      path: '/api/dashboard/summary',
      responses: {
        200: z.object({
          cards: z.object({
            totalTransaksi: z.number(),
            belumDibayar: z.number(),
            sudahDibayar: z.number(),
            invoiceTerbit: z.number(),
            totalOmzet: z.number(),
          }),
          transaksiPerBulan: z.array(z.object({
            month: z.string(),
            count: z.number(),
          })),
          pieJenisProses: z.array(z.object({
            namaProses: z.string(),
            count: z.number(),
          })),
          transaksiLama: z.array(z.custom<any>()),
        }),
      },
    },
  },
  clients: {
    list: {
      method: 'GET' as const,
      path: '/api/clients',
      responses: {
        200: z.array(z.custom<typeof clients.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/clients',
      input: insertClientSchema,
      responses: {
        201: z.custom<typeof clients.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/clients/:id',
      input: insertClientSchema.partial(),
      responses: {
        200: z.custom<typeof clients.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/clients/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  services: {
    list: {
      method: 'GET' as const,
      path: '/api/services',
      responses: {
        200: z.array(z.custom<typeof services.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/services',
      input: insertServiceSchema,
      responses: {
        201: z.custom<typeof services.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/services/:id',
      input: insertServiceSchema.partial(),
      responses: {
        200: z.custom<typeof services.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/services/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions',
      input: z.object({
        status: z.string().optional(),
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<any>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/transactions/:id',
      responses: {
        200: z.custom<any>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/transactions',
      input: insertTransactionSchema,
      responses: {
        201: z.custom<typeof transactions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/transactions/:id',
      input: insertTransactionSchema.partial(),
      responses: {
        200: z.custom<typeof transactions.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/transactions/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    bulkPayment: {
      method: 'POST' as const,
      path: '/api/transactions/bulk-payment',
      input: bulkPaymentSchema,
      responses: {
        200: z.object({ message: z.string(), count: z.number() }),
      },
    },
  },
  invoices: {
    list: {
      method: 'GET' as const,
      path: '/api/invoices',
      responses: {
        200: z.array(z.custom<any>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/invoices/:id',
      responses: {
        200: z.custom<any>(),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/invoices/generate',
      input: generateInvoiceSchema,
      responses: {
        201: z.custom<typeof invoices.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  reports: {
    partner: {
      method: 'GET' as const,
      path: '/api/reports/partner',
      input: z.object({ month: z.string().optional(), status: z.string().optional() }).optional(),
      responses: { 200: z.array(z.any()) },
    },
    operational: {
      method: 'GET' as const,
      path: '/api/reports/operational',
      input: z.object({ year: z.string().optional(), month: z.string().optional() }).optional(),
      responses: { 200: z.array(z.any()) },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
