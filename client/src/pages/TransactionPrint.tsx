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

  const getDayName = (date: Date) => {
    const days = ["MINGGU", "SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];
    return days[date.getDay()];
  };

  const tanggal = new Date(transaction.tanggalKwitansi);
  const hariTanggal = `${getDayName(tanggal)}, ${format(tanggal, "dd MMMM yyyy", { locale: localeId }).toUpperCase()}`;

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

  const totalEstimasi = transaction.totalEstimasi || 0;
  const pembulatanEstimasi = transaction.totalAkhir || 0;

  return (
    <div className="min-h-screen bg-white p-4" style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; }
          .print-container { margin: 0; padding: 10px; }
        }
        @page { margin: 10mm; }
      `}</style>

      <div className="print-container max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <h1 className="text-lg font-bold text-blue-800" style={{ color: '#1e3a8a' }}>JASA KONSULTAN VINNOJAYA</h1>
        </div>

        {/* Info Header */}
        <table className="w-full mb-2 text-xs">
          <tbody>
            <tr>
              <td className="font-bold" style={{ width: '120px' }}>HARI / TGL</td>
              <td>: {hariTanggal}</td>
            </tr>
            <tr>
              <td className="font-bold bg-yellow-200" style={{ backgroundColor: '#fef08a' }}>PROSES</td>
              <td className="bg-yellow-200" style={{ backgroundColor: '#fef08a' }}>: {transaction.snapshotNamaProses}</td>
            </tr>
            <tr>
              <td className="font-bold">CABANG</td>
              <td>: {transaction.snapshotNamaNasabah}</td>
            </tr>
            <tr>
              <td className="font-bold">NOPOL</td>
              <td>: {transaction.noPolisi}</td>
            </tr>
          </tbody>
        </table>

        {/* Main Table - NOTICE */}
        <table className="w-full border-collapse text-xs mb-1">
          <thead>
            <tr>
              <th className="border border-black p-1 text-left bg-gray-100" style={{ width: '60%' }}>NOTICE</th>
              <th className="border border-black p-1 text-center bg-gray-100" style={{ width: '40%' }}>NILAI</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black p-1"></td>
              <td className="border border-black p-1 text-center font-bold text-red-600">2</td>
            </tr>
            <tr>
              <td className="border border-black p-1">BBNKB</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.bbnkb > 0 ? transaction.bbnkb.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">PKB Pokok</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.pkbPokok > 0 ? transaction.pkbPokok.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">PKB Denda</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.pkbDenda > 0 ? transaction.pkbDenda.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">SWDKLLJ Pokok</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.swdklljPokok > 0 ? transaction.swdklljPokok.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">SWDKLLJ Denda</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.swdklljDenda > 0 ? transaction.swdklljDenda.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">Adm STNK</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.admSTNK > 0 ? transaction.admSTNK.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">Adm TNKB</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.admTNKB > 0 ? transaction.admTNKB.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">PNBP Nopol Pilihan</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.pnbpNopolPilihan > 0 ? transaction.pnbpNopolPilihan.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">PAJAK terlambat ({transaction.pajakTerlambat || 0}) Tahun</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.pajakTerlambatNominal > 0 ? transaction.pajakTerlambatNominal.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">KENAIKAN PKB Pokok 10%</td>
              <td className="border border-black p-1 text-right font-mono"></td>
            </tr>
            <tr className="bg-yellow-100" style={{ backgroundColor: '#fef9c3' }}>
              <td className="border border-black p-1 text-right font-bold">JUMLAH :</td>
              <td className="border border-black p-1 text-right font-mono font-bold">
                {jumlahPajak.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Additional Costs Table */}
        <table className="w-full border-collapse text-xs mb-1">
          <tbody>
            <tr>
              <td className="border border-black p-1" style={{ width: '60%' }}>PROSES</td>
              <td className="border border-black p-1 text-right font-mono" style={{ width: '40%' }}>
                {transaction.biayaProses > 0 ? transaction.biayaProses.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">JASA</td>
              <td className="border border-black p-1 text-right font-mono">
                {transaction.biayaJasa > 0 ? transaction.biayaJasa.toLocaleString() : ''}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-1">PAJAK MATI</td>
              <td className="border border-black p-1 text-right font-mono"></td>
            </tr>
            <tr>
              <td className="border border-black p-1">KTP MOBIL DKI</td>
              <td className="border border-black p-1 text-right font-mono"></td>
            </tr>
            <tr>
              <td className="border border-black p-1">AN PT</td>
              <td className="border border-black p-1 text-right font-mono"></td>
            </tr>
          </tbody>
        </table>

        {/* Totals */}
        <table className="w-full border-collapse text-xs mb-2">
          <tbody>
            <tr className="bg-yellow-200" style={{ backgroundColor: '#fef08a' }}>
              <td className="border border-black p-1 text-right font-bold" style={{ width: '60%' }}>TOTAL ESTIMASI :</td>
              <td className="border border-black p-1 text-right font-mono font-bold" style={{ width: '40%' }}>
                {totalEstimasi.toLocaleString()}
              </td>
            </tr>
            <tr className="bg-yellow-200" style={{ backgroundColor: '#fef08a' }}>
              <td className="border border-black p-1 text-right font-bold">PEMBULATAN ESTIMASI :</td>
              <td className="border border-black p-1 text-right font-mono font-bold">
                {pembulatanEstimasi.toLocaleString()}
              </td>
            </tr>
            <tr className="bg-green-200" style={{ backgroundColor: '#bbf7d0' }}>
              <td className="border border-black p-1 text-right font-bold">WAKTU PROSES :</td>
              <td className="border border-black p-1 text-center font-bold">3-5 HARI KERJA</td>
            </tr>
          </tbody>
        </table>

        {/* Note */}
        <div className="text-xs p-2 bg-red-50 border border-red-300" style={{ backgroundColor: '#fef2f2', borderColor: '#fca5a5' }}>
          <p className="text-red-700" style={{ color: '#b91c1c' }}>
            <span className="font-bold">NOTE :</span> Perhitungan diatas merupakan biaya estimasi sementara terutama untuk notice yang tercetak dan kami masukan pajak kepemilikan (1) / progresif (1). Apabila ada selisih dari notice tercetak baik itu kekurangan bayar ataupun kelebihan bayar akan dikembalikan ataupun ditagihkan kepada pihak Customer.
          </p>
        </div>

        {/* Keterangan if exists */}
        {transaction.keterangan && (
          <div className="mt-2 text-xs">
            <p className="font-bold">KETERANGAN:</p>
            <p className="border border-gray-400 p-1">{transaction.keterangan}</p>
          </div>
        )}
      </div>
    </div>
  );
}
