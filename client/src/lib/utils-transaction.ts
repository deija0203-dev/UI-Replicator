/**
 * Map jenis kwitansi code to display label
 * ADR → Adira (ADR)
 * TWP → WP (TWP)
 * KPR → Koperasi (KPR)
 */
export function formatJenisKwitansi(code: string): string {
  const mapping: Record<string, string> = {
    ADR: "Adira (ADR)",
    TWP: "WP (TWP)",
    KPR: "Koperasi (KPR)",
  };
  return mapping[code] || code;
}
