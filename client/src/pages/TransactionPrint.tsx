import { useTransaction } from "@/hooks/use-transactions";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { useEffect } from "react";

export default function TransactionPrint() {
  const [match, params] = useRoute("/transactions/:id/print");
  const id = match ? Number(params.id) : 0;
  const { data: transaction, isLoading } = useTransaction(id);

  useEffect(() => {
    if (!isLoading && transaction) {
      setTimeout(() => window.print(), 500);
    }
  }, [isLoading, transaction]);

  if (isLoading || !transaction) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const jumlahPajak = 
    (transaction.bbnkb || 0) +
    (transaction.pkbPokok || 0) +
    (transaction.pkbDenda || 0) +
    (transaction.swdklljPokok || 0) +
    (transaction.swdklljDenda || 0) +
    (transaction.admSTNK || 0) +
    (transaction.admTNKB || 0) +
    (transaction.pnbpNopolPilihan || 0) +
    (transaction.pajakTerlambatNominal || 0);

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
          <h2 className="text-lg font-bold">KWITANSI</h2>
          <p className="text-sm">No: {transaction.noKwitansi}</p>
        </div>

        {/* Info */}
        <table className="w-full mb-6 text-sm">
          <tbody>
            <tr>
              <td className="py-1" style={{ width: '150px' }}>Tanggal</td>
              <td>: {format(new Date(transaction.tanggalKwitansi), "dd MMMM yyyy", { locale: localeId })}</td>
            </tr>
            <tr>
              <td className="py-1">Proses</td>
              <td>: {transaction.service?.namaProses || "-"}</td>
            </tr>
            <tr>
              <td className="py-1">Nasabah</td>
              <td>: {transaction.snapshotNamaNasabah}</td>
            </tr>
            <tr>
              <td className="py-1">No Polisi</td>
              <td>: {transaction.noPolisi}</td>
            </tr>
            <tr>
              <td className="py-1">Merk/Tahun</td>
              <td>: {transaction.merkTahun}</td>
            </tr>
            <tr>
              <td className="py-1">Jenis Kendaraan</td>
              <td>: {transaction.jenisKendaraan}</td>
            </tr>
          </tbody>
        </table>

        {/* Rincian Biaya */}
        <h3 className="font-bold mb-2">Rincian Biaya:</h3>
        <table className="w-full mb-4 text-sm border border-black">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-black p-2 text-left">Uraian</th>
              <th className="border border-black p-2 text-right" style={{ width: '150px' }}>Jumlah (Rp)</th>
            </tr>
          </thead>
          <tbody>
            {transaction.bbnkb > 0 && (
              <tr><td className="border border-black p-2">BBNKB</td><td className="border border-black p-2 text-right">{transaction.bbnkb.toLocaleString()}</td></tr>
            )}
            {transaction.pkbPokok > 0 && (
              <tr><td className="border border-black p-2">PKB Pokok</td><td className="border border-black p-2 text-right">{transaction.pkbPokok.toLocaleString()}</td></tr>
            )}
            {transaction.pkbDenda > 0 && (
              <tr><td className="border border-black p-2">PKB Denda</td><td className="border border-black p-2 text-right">{transaction.pkbDenda.toLocaleString()}</td></tr>
            )}
            {transaction.swdklljPokok > 0 && (
              <tr><td className="border border-black p-2">SWDKLLJ Pokok</td><td className="border border-black p-2 text-right">{transaction.swdklljPokok.toLocaleString()}</td></tr>
            )}
            {transaction.swdklljDenda > 0 && (
              <tr><td className="border border-black p-2">SWDKLLJ Denda</td><td className="border border-black p-2 text-right">{transaction.swdklljDenda.toLocaleString()}</td></tr>
            )}
            {transaction.admSTNK > 0 && (
              <tr><td className="border border-black p-2">ADM STNK</td><td className="border border-black p-2 text-right">{transaction.admSTNK.toLocaleString()}</td></tr>
            )}
            {transaction.admTNKB > 0 && (
              <tr><td className="border border-black p-2">ADM TNKB</td><td className="border border-black p-2 text-right">{transaction.admTNKB.toLocaleString()}</td></tr>
            )}
            {transaction.pnbpNopolPilihan > 0 && (
              <tr><td className="border border-black p-2">PNBP Nopol Pilihan</td><td className="border border-black p-2 text-right">{transaction.pnbpNopolPilihan.toLocaleString()}</td></tr>
            )}
            {transaction.pajakTerlambatNominal > 0 && (
              <tr><td className="border border-black p-2">Pajak Terlambat</td><td className="border border-black p-2 text-right">{transaction.pajakTerlambatNominal.toLocaleString()}</td></tr>
            )}
            <tr className="bg-gray-100 font-bold">
              <td className="border border-black p-2">Jumlah Pajak</td>
              <td className="border border-black p-2 text-right">{jumlahPajak.toLocaleString()}</td>
            </tr>
            {transaction.biayaProses > 0 && (
              <tr><td className="border border-black p-2">Biaya Proses</td><td className="border border-black p-2 text-right">{transaction.biayaProses.toLocaleString()}</td></tr>
            )}
            {transaction.biayaJasa > 0 && (
              <tr><td className="border border-black p-2">Biaya Jasa</td><td className="border border-black p-2 text-right">{transaction.biayaJasa.toLocaleString()}</td></tr>
            )}
            {transaction.biayaLainnya > 0 && (
              <tr><td className="border border-black p-2">Biaya Lainnya</td><td className="border border-black p-2 text-right">{transaction.biayaLainnya.toLocaleString()}</td></tr>
            )}
            <tr className="bg-gray-200 font-bold">
              <td className="border border-black p-2">Total Estimasi</td>
              <td className="border border-black p-2 text-right">{(transaction.totalEstimasi || 0).toLocaleString()}</td>
            </tr>
            {transaction.pembulatan !== 0 && (
              <tr><td className="border border-black p-2">Pembulatan</td><td className="border border-black p-2 text-right">{transaction.pembulatan.toLocaleString()}</td></tr>
            )}
            <tr className="bg-gray-300 font-bold text-base">
              <td className="border border-black p-2">TOTAL AKHIR</td>
              <td className="border border-black p-2 text-right">{(transaction.totalAkhir || 0).toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        {/* Keterangan */}
        {transaction.keterangan && (
          <div className="mb-6">
            <p className="font-bold">Keterangan:</p>
            <p className="text-sm">{transaction.keterangan}</p>
          </div>
        )}

        {/* Note */}
        <div className="text-xs p-3 border border-gray-400 mb-6">
          <p><strong>Catatan:</strong> Perhitungan diatas merupakan biaya estimasi sementara. Apabila ada selisih dari notice tercetak baik kekurangan bayar ataupun kelebihan bayar akan dikembalikan/ditagihkan kepada pihak Customer.</p>
        </div>

        {/* Signature */}
        <div className="flex justify-between mt-8">
          <div className="text-center">
            <p>Nasabah</p>
            <div className="h-16"></div>
            <p className="border-t border-black pt-1">( ________________ )</p>
          </div>
          <div className="text-center">
            <p>Biro Jasa</p>
            <div className="h-16"></div>
            <p className="border-t border-black pt-1">( ________________ )</p>
          </div>
        </div>
      </div>
    </div>
  );
}
