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

  return (
    <div className="min-h-screen bg-white p-8" style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; }
        }
        @page { margin: 15mm; }
      `}</style>

      <div className="max-w-2xl mx-auto">
        {/* Kop Surat */}
        <div className="mb-6">
          <div className="flex items-center justify-center gap-4">
            {/* Logo BKA */}
            <div style={{ 
              width: '75px', 
              height: '75px', 
              borderRadius: '50%', 
              border: '2px solid #1e3a5f',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #f5d5d5 0%, #f8e0e0 50%, #faf0f0 100%)',
              flexShrink: 0,
              position: 'relative'
            }}>
              <span style={{ 
                fontFamily: 'Arial Black, Arial, sans-serif',
                fontSize: '22px', 
                fontWeight: '900', 
                color: '#1e3a5f',
                letterSpacing: '-1px',
                textShadow: '1px 1px 0px rgba(30,58,95,0.3)'
              }}>BKA</span>
            </div>
            {/* Company Name */}
            <div className="text-center flex-1">
              <h1 style={{ 
                fontFamily: 'Times New Roman, serif',
                fontSize: '28px', 
                fontWeight: 'bold', 
                fontStyle: 'italic',
                color: '#1e3a5f',
                margin: 0
              }}>PT BIRU KHATULISTIWA ABADI</h1>
              <p style={{ 
                fontFamily: 'Times New Roman, serif',
                fontSize: '13px', 
                fontStyle: 'italic',
                color: '#1e3a5f',
                margin: '4px 0 0 0'
              }}>Jl. Lapangan No. 11 RT.03 RW.02 Kel. Kranji Kec. Bekasi Barat</p>
              <p style={{ 
                fontFamily: 'Times New Roman, serif',
                fontSize: '13px', 
                fontWeight: 'bold',
                fontStyle: 'italic',
                color: '#1e3a5f',
                margin: '2px 0 0 0'
              }}>Kota Bekasi, 17135</p>
              <p style={{ 
                fontFamily: 'Times New Roman, serif',
                fontSize: '13px', 
                fontStyle: 'italic',
                color: '#1e3a5f',
                margin: '2px 0 0 0',
                textDecoration: 'underline'
              }}>Tlp. 081297241340</p>
            </div>
          </div>
          {/* Double Line */}
          <div style={{ marginTop: '8px', borderTop: '2px solid #1e3a5f' }}></div>
          <div style={{ marginTop: '2px', borderTop: '1px solid #1e3a5f' }}></div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold">TANDA TERIMA / INVOICE</h2>
          <p className="text-sm">No: {invoice.noInvoice}</p>
        </div>

        {/* Customer Info */}
        <table className="w-full mb-6 text-sm">
          <tbody>
            <tr>
              <td className="py-1" style={{ width: '150px' }}>Tanggal</td>
              <td>: {format(new Date(invoice.tanggalInvoice), "dd MMMM yyyy", { locale: localeId })}</td>
            </tr>
            <tr>
              <td className="py-1">Telah terima dari</td>
              <td>: {tx.snapshotNamaNasabah}</td>
            </tr>
            <tr>
              <td className="py-1">Alamat</td>
              <td>: {client?.alamat || '-'}</td>
            </tr>
            <tr>
              <td className="py-1">Untuk Pengurusan</td>
              <td>: {tx.snapshotNamaProses}</td>
            </tr>
            <tr>
              <td className="py-1">No Polisi</td>
              <td>: {tx.noPolisi}</td>
            </tr>
            <tr>
              <td className="py-1">Merk/Tipe</td>
              <td>: {tx.merkTahun}</td>
            </tr>
            <tr>
              <td className="py-1">Jenis Kendaraan</td>
              <td>: {tx.jenisKendaraan}</td>
            </tr>
          </tbody>
        </table>

        {/* Rincian Biaya Realisasi */}
        <h3 className="font-bold mb-2">Rincian Biaya Realisasi:</h3>
        <table className="w-full mb-4 text-sm border border-black">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-black p-2 text-left">Uraian</th>
              <th className="border border-black p-2 text-right" style={{ width: '150px' }}>Jumlah (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.bpkbActual || 0) > 0 && (
              <tr><td className="border border-black p-2">BPKB</td><td className="border border-black p-2 text-right">{(invoice.bpkbActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.pkbActual || 0) > 0 && (
              <tr><td className="border border-black p-2">PKB</td><td className="border border-black p-2 text-right">{(invoice.pkbActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.swdkljActual || 0) > 0 && (
              <tr><td className="border border-black p-2">SWDKLLJ</td><td className="border border-black p-2 text-right">{(invoice.swdkljActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.dendaActual || 0) > 0 && (
              <tr><td className="border border-black p-2">Denda</td><td className="border border-black p-2 text-right">{(invoice.dendaActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.admSTNKActual || 0) > 0 && (
              <tr><td className="border border-black p-2">ADM STNK</td><td className="border border-black p-2 text-right">{(invoice.admSTNKActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.admTNKBActual || 0) > 0 && (
              <tr><td className="border border-black p-2">ADM TNKB</td><td className="border border-black p-2 text-right">{(invoice.admTNKBActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.pnbpNopolPilihanActual || 0) > 0 && (
              <tr><td className="border border-black p-2">PNBP Nopol Pilihan</td><td className="border border-black p-2 text-right">{(invoice.pnbpNopolPilihanActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.pajakTerlambatActual || 0) > 0 && (
              <tr><td className="border border-black p-2">Pajak Terlambat</td><td className="border border-black p-2 text-right">{(invoice.pajakTerlambatActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.biayaProsesActual || 0) > 0 && (
              <tr><td className="border border-black p-2">Biaya Proses</td><td className="border border-black p-2 text-right">{(invoice.biayaProsesActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.biayaLainnyaActual || 0) > 0 && (
              <tr><td className="border border-black p-2">Biaya Lainnya</td><td className="border border-black p-2 text-right">{(invoice.biayaLainnyaActual || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.kertasGesek || 0) > 0 && (
              <tr><td className="border border-black p-2">Kertas Gesek</td><td className="border border-black p-2 text-right">{(invoice.kertasGesek || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.legalitirCF || 0) > 0 && (
              <tr><td className="border border-black p-2">Legalitir CF</td><td className="border border-black p-2 text-right">{(invoice.legalitirCF || 0).toLocaleString()}</td></tr>
            )}
            {(invoice.jasaBCC || 0) > 0 && (
              <tr><td className="border border-black p-2">Jasa BCC</td><td className="border border-black p-2 text-right">{(invoice.jasaBCC || 0).toLocaleString()}</td></tr>
            )}
            <tr className="bg-gray-200 font-bold">
              <td className="border border-black p-2">Total Realisasi</td>
              <td className="border border-black p-2 text-right">{(invoice.totalRealisasi || invoice.totalInvoice || 0).toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        {/* Summary Pembayaran */}
        <table className="w-full mb-4 text-sm border border-black">
          <tbody>
            <tr>
              <td className="border border-black p-2">Total Estimasi (dari Kwitansi)</td>
              <td className="border border-black p-2 text-right" style={{ width: '150px' }}>{(invoice.totalEstimasi || tx.totalAkhir || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td className="border border-black p-2">Total Realisasi</td>
              <td className="border border-black p-2 text-right">{(invoice.totalRealisasi || invoice.totalInvoice || 0).toLocaleString()}</td>
            </tr>
            <tr className={invoice.selisih > 0 ? "bg-red-100" : invoice.selisih < 0 ? "bg-blue-100" : "bg-green-100"}>
              <td className="border border-black p-2 font-bold">
                Selisih {invoice.selisih > 0 ? "(Kurang Bayar)" : invoice.selisih < 0 ? "(Lebih Bayar)" : "(Pas)"}
              </td>
              <td className="border border-black p-2 text-right font-bold">{Math.abs(invoice.selisih || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td className="border border-black p-2">DP Diterima</td>
              <td className="border border-black p-2 text-right">{(tx.dpAmount || invoice.pembayaran || 0).toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        {/* Documents Received */}
        {(invoice.dokumenKTP || invoice.dokumenBPKB || invoice.dokumenSTNK) && (
          <div className="mb-4 p-3 border border-gray-400">
            <p className="font-bold mb-2">Dokumen Diterima:</p>
            <div className="flex gap-6 text-sm">
              {invoice.dokumenKTP && <span>KTP: {invoice.dokumenKTP}</span>}
              {invoice.dokumenBPKB && <span>BPKB: {invoice.dokumenBPKB}</span>}
              {invoice.dokumenSTNK && <span>STNK: {invoice.dokumenSTNK}</span>}
            </div>
          </div>
        )}

        {/* Status */}
        <div className="mb-6 p-3 border border-gray-400">
          <p><strong>Status:</strong> {invoice.status === "LUNAS" ? "LUNAS" : "BELUM LUNAS"}</p>
          <p><strong>Ref. Kwitansi:</strong> {tx.noKwitansi}</p>
        </div>

        {/* Signature */}
        <div className="flex justify-end mt-8">
          <div className="text-center">
            <p>Bekasi, {format(new Date(invoice.tanggalInvoice), "dd MMMM yyyy", { locale: localeId })}</p>
            <p className="mt-1">Hormat Kami</p>
            <div className="h-16"></div>
            <p className="border-t border-black pt-1">( ________________ )</p>
          </div>
        </div>
      </div>
    </div>
  );
}
