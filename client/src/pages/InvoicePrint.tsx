import { useInvoice } from "@/hooks/use-invoices";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { useEffect } from "react";
import { formatJenisKwitansi } from "@/lib/utils-transaction";

export default function InvoicePrint() {
  const [match, params] = useRoute("/invoices/:id/print");
  const id = match ? Number(params.id) : 0;
  const { data: invoice, isLoading } = useInvoice(id);

  useEffect(() => {
    if (!isLoading && invoice) {
      window.print();
    }
  }, [isLoading, invoice]);

  if (isLoading || !invoice) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const tx = invoice.transaction;
  const client = tx.client;

  return (
    <div className="min-h-screen bg-white p-8" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; }
          .print-container { margin: 0; padding: 0; }
        }
      `}</style>

      <div className="print-container max-w-4xl mx-auto">
        {/* Header */}
        <div className="border-b-2 border-black pb-4 mb-6">
          <div className="text-center mb-4">
            <h1 className="text-2xl font-bold">BIRO JASA ADMINISTRASI KENDARAAN</h1>
            <p className="text-sm text-gray-600">Jl. Merdeka No. 123, Jakarta 12345</p>
            <p className="text-sm text-gray-600">Telp. 021-1234567 | Email: info@birojasa.co.id</p>
          </div>
        </div>

        {/* Judul Dokumen */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold">INVOICE</h2>
          <p className="text-sm text-gray-600">No. {invoice.noInvoice}</p>
        </div>

        {/* Info Invoice */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-bold mb-3 underline">INVOICE KEPADA</h3>
            <table className="text-sm w-full">
              <tbody>
                <tr>
                  <td className="font-semibold">Nama</td>
                  <td className="px-2">:</td>
                  <td>{client?.namaNasabah}</td>
                </tr>
                <tr>
                  <td className="font-semibold">Alamat</td>
                  <td className="px-2">:</td>
                  <td>{client?.alamat}</td>
                </tr>
                <tr>
                  <td className="font-semibold">No Rekening</td>
                  <td className="px-2">:</td>
                  <td>{client?.noRekening}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-bold mb-3 underline">INFORMASI INVOICE</h3>
            <table className="text-sm w-full">
              <tbody>
                <tr>
                  <td className="font-semibold w-32">No Invoice</td>
                  <td className="px-2">:</td>
                  <td className="font-mono">{invoice.noInvoice}</td>
                </tr>
                <tr>
                  <td className="font-semibold">Tgl Invoice</td>
                  <td className="px-2">:</td>
                  <td>{format(new Date(invoice.tanggalInvoice), "dd MMMM yyyy")}</td>
                </tr>
                <tr>
                  <td className="font-semibold">Ref. Kwitansi</td>
                  <td className="px-2">:</td>
                  <td className="font-mono">{tx.noKwitansi}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Data Kendaraan */}
        <div className="mb-8">
          <h3 className="font-bold mb-3 underline">DATA KENDARAAN</h3>
          <table className="text-sm w-full">
            <tbody>
              <tr>
                <td className="font-semibold w-32">No Polisi</td>
                <td className="px-2">:</td>
                <td className="font-mono font-bold">{tx.noPolisi}</td>
                <td className="font-semibold w-32 pl-8">Jenis Kendaraan</td>
                <td className="px-2">:</td>
                <td>{tx.jenisKendaraan}</td>
              </tr>
              <tr>
                <td className="font-semibold">Merk / Tahun</td>
                <td className="px-2">:</td>
                <td>{tx.merkTahun}</td>
                <td className="font-semibold pl-8">No BPKB</td>
                <td className="px-2">:</td>
                <td>{tx.noBPKB}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Rincian Biaya */}
        <div className="mb-8">
          <h3 className="font-bold mb-3 underline">RINCIAN BIAYA</h3>
          <table className="text-sm w-full border border-gray-400">
            <thead>
              <tr className="border-b border-gray-400 bg-gray-100">
                <th className="border-r border-gray-400 p-2 text-left">URAIAN BIAYA</th>
                <th className="p-2 text-right">JUMLAH (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {invoice.biayaJasaActual > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Biaya Jasa</td>
                  <td className="p-2 text-right font-mono">{invoice.biayaJasaActual.toLocaleString()}</td>
                </tr>
              )}
              {invoice.pajakActual > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Pajak</td>
                  <td className="p-2 text-right font-mono">{invoice.pajakActual.toLocaleString()}</td>
                </tr>
              )}
              {invoice.swdkljActual > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">SWDKLJ</td>
                  <td className="p-2 text-right font-mono">{invoice.swdkljActual.toLocaleString()}</td>
                </tr>
              )}
              {invoice.tunggakanActual > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Tunggakan</td>
                  <td className="p-2 text-right font-mono">{invoice.tunggakanActual.toLocaleString()}</td>
                </tr>
              )}
              {invoice.biayaTambahanActual > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Biaya Tambahan</td>
                  <td className="p-2 text-right font-mono">{invoice.biayaTambahanActual.toLocaleString()}</td>
                </tr>
              )}
              <tr className="bg-gray-100 font-bold border-t-2 border-black">
                <td className="border-r border-gray-400 p-2">TOTAL INVOICE</td>
                <td className="p-2 text-right font-mono">{invoice.totalInvoice.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Rekapitulasi Pembayaran */}
        <div className="mb-8 p-4 border border-gray-400 bg-gray-50">
          <h3 className="font-bold mb-3">REKAPITULASI PEMBAYARAN</h3>
          <table className="text-sm w-full">
            <tbody>
              <tr>
                <td className="font-semibold">Total Invoice</td>
                <td className="px-2">:</td>
                <td className="text-right font-mono">Rp {invoice.totalInvoice.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="font-semibold text-blue-600">Pembayaran / DP</td>
                <td className="px-2">:</td>
                <td className="text-right font-mono text-blue-600">Rp {invoice.pembayaran.toLocaleString()}</td>
              </tr>
              <tr className={`font-bold text-lg ${invoice.sisa > 0 ? "text-orange-600" : "text-green-600"}`}>
                <td className="font-semibold">{invoice.sisa > 0 ? "SISA / KURANG" : "LEBIH BAYAR"}</td>
                <td className="px-2">:</td>
                <td className="text-right font-mono">Rp {Math.abs(invoice.sisa).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Status Pembayaran */}
        <div className="mb-8 p-4 border border-gray-400">
          <p className="text-sm">
            <span className="font-semibold">Status Pembayaran: </span>
            <span className={`font-bold ${
              invoice.status === "LUNAS" ? "text-green-600" :
              invoice.status === "TERBIT" ? "text-orange-600" :
              "text-gray-600"
            }`}>
              {invoice.status === "LUNAS" ? "LUNAS" :
               invoice.status === "TERBIT" ? "BELUM LUNAS" :
               "DIBATALKAN"}
            </span>
          </p>
        </div>

        {/* Tanda Tangan */}
        <div className="grid grid-cols-3 gap-4 mt-12">
          <div className="text-center">
            <p className="text-sm mb-12">Dibuat Oleh</p>
            <p className="border-t border-black pt-2 text-sm">____________________</p>
            <p className="text-xs text-gray-600 mt-1">Admin</p>
          </div>
          <div></div>
          <div className="text-center">
            <p className="text-sm mb-12">Mengetahui</p>
            <p className="border-t border-black pt-2 text-sm">____________________</p>
            <p className="text-xs text-gray-600 mt-1">Pimpinan</p>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-gray-400 text-center text-xs text-gray-600">
          <p>Dokumen ini dicetak pada {format(new Date(), "dd MMMM yyyy 'pukul' HH:mm:ss")}</p>
          <p className="mt-2 text-xs">Silakan simpan dokumen ini untuk arsip administrasi Anda</p>
        </div>
      </div>
    </div>
  );
}
