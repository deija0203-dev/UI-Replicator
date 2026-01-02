import { useInvoice } from "@/hooks/use-invoices";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { useEffect } from "react";

export default function InvoicePrint() {
  const [match, params] = useRoute("/invoices/:id/print");
  const id = match ? Number(params.id) : 0;
  const { data: invoice, isLoading } = useInvoice(id);

  useEffect(() => {
    if (!isLoading && invoice) {
      setTimeout(() => window.print(), 500);
    }
  }, [isLoading, invoice]);

  if (isLoading || !invoice) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const tx = invoice.transaction;
  const client = tx.client;

  const getDayName = (date: Date) => {
    const days = ["MINGGU", "SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];
    return days[date.getDay()];
  };

  const tanggal = new Date(invoice.tanggalInvoice);
  const tanggalFormatted = format(tanggal, "dd / MM / yyyy");

  return (
    <div className="min-h-screen bg-pink-50 p-4" style={{ fontFamily: 'Arial, sans-serif', fontSize: '11px', backgroundColor: '#fce4ec' }}>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; }
          .print-container { margin: 0; padding: 5px; }
        }
        @page { margin: 5mm; size: landscape; }
      `}</style>

      <div className="print-container max-w-3xl mx-auto" style={{ backgroundColor: '#fce4ec' }}>
        {/* Header */}
        <div className="text-center mb-2">
          <h1 className="text-xl font-bold" style={{ color: '#1565c0' }}>BIRO JASA</h1>
          <h2 className="text-lg font-bold" style={{ color: '#1565c0' }}>BIRU KHATULISTIWA ABADI</h2>
          <p className="text-xs">Jl. Lapangan RT 03 RW 02 Bekasi Telp/WA : 081297241340 - 082283989950 Email widiyanLsarifa@gmail.com</p>
          <p className="text-xs mt-1 font-semibold" style={{ color: '#1565c0' }}>STNK : Perpanjang, BBN, Mutasi, BPKB, dll</p>
        </div>

        {/* Title */}
        <div className="text-center mb-3">
          <h3 className="text-base font-bold border-b-2 border-black inline-block px-4">TANDA TERIMA</h3>
        </div>

        {/* Main Content - Two Columns */}
        <div className="flex gap-4">
          {/* Left Column - Estimasi Biaya */}
          <div className="flex-1">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th colSpan={3} className="text-left font-bold pb-1">Estimasi Biaya</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-0.5">BPKB</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.bpkbActual || 0) > 0 ? (invoice.bpkbActual || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">PKB</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.pkbActual || 0) > 0 ? (invoice.pkbActual || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">SWDKLLJ</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.swdkljActual || 0) > 0 ? (invoice.swdkljActual || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">Denda</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.dendaActual || 0) > 0 ? (invoice.dendaActual || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">ADM STNK</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.admSTNKActual || 0) > 0 ? (invoice.admSTNKActual || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">ADM TNKB</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.admTNKBActual || 0) > 0 ? (invoice.admTNKBActual || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">Kertas Gesek</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.kertasGesek || 0) > 0 ? (invoice.kertasGesek || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">Legalitir CF</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.legalitirCF || 0) > 0 ? (invoice.legalitirCF || 0).toLocaleString() : ''}</td>
                </tr>
                <tr>
                  <td className="py-0.5">Jasa BCC</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{(invoice.jasaBCC || 0) > 0 ? (invoice.jasaBCC || 0).toLocaleString() : ''}</td>
                </tr>
                <tr className="border-t border-black">
                  <td className="py-1 font-bold">Total Biaya</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono font-bold">{invoice.totalInvoice.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-0.5">Uang Muka</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono">{invoice.pembayaran > 0 ? invoice.pembayaran.toLocaleString() : ''}</td>
                </tr>
                <tr className="border-t border-black">
                  <td className="py-1 font-bold">Sisa</td>
                  <td className="px-1">: Rp</td>
                  <td className="text-right font-mono font-bold">{invoice.sisa > 0 ? invoice.sisa.toLocaleString() : '0'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Right Column - Customer Info */}
          <div className="flex-1">
            <div className="text-xs mb-2">
              <span className="font-bold">No: </span>
              <span className="font-mono border-b border-black px-2">{invoice.noInvoice}</span>
            </div>

            <table className="w-full text-xs">
              <tbody>
                <tr>
                  <td className="py-0.5 align-top" style={{ width: '100px' }}>Telah terima dari</td>
                  <td>: {tx.snapshotNamaNasabah}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">No</td>
                  <td>: {tx.noPolisi}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Alamat / Telp.</td>
                  <td>: {client?.alamat || '-'}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Untuk Pengurusan</td>
                  <td>: {tx.snapshotNamaProses}</td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Merk / Tipe Kendaraan</td>
                  <td>: {tx.merkTahun}</td>
                </tr>
              </tbody>
            </table>

            {/* Vehicle Type Checkbox */}
            <div className="flex gap-4 mt-2 text-xs">
              <label className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 border border-black" style={{ backgroundColor: tx.jenisKendaraan === 'MOTOR' ? '#000' : 'transparent' }}></span>
                MOTOR
              </label>
              <label className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 border border-black" style={{ backgroundColor: tx.jenisKendaraan === 'MOBIL' ? '#000' : 'transparent' }}></span>
                MOBIL
              </label>
            </div>

            {/* Dokumen Section */}
            <div className="mt-3 text-xs">
              <p className="font-bold mb-1">Dokumen</p>
              <div className="grid grid-cols-2 gap-1">
                <label className="flex items-center gap-1">
                  <span className="inline-block w-3 h-3 border border-black"></span>
                  KTP Asli / FC
                </label>
                <label className="flex items-center gap-1">
                  <span className="inline-block w-3 h-3 border border-black"></span>
                  BPKB Asli / FC
                </label>
                <label className="flex items-center gap-1">
                  <span className="inline-block w-3 h-3 border border-black"></span>
                  STNK Asli / FC
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-end mt-4 text-xs">
          <div></div>
          <div className="text-center">
            <p>Bekasi, Tgl: {tanggalFormatted}</p>
            <p className="mt-8">Hormat Kami</p>
            <p className="mt-6 border-t border-black pt-1">( __________________ )</p>
          </div>
        </div>
      </div>
    </div>
  );
}
