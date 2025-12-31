import { useTransaction } from "@/hooks/use-transactions";
import { useRoute } from "wouter";
import { format } from "date-fns";
import { useEffect } from "react";
import { formatJenisKwitansi } from "@/lib/utils-transaction";

export default function TransactionPrint() {
  const [match, params] = useRoute("/transactions/:id/print");
  const id = match ? Number(params.id) : 0;
  const { data: transaction, isLoading } = useTransaction(id);

  useEffect(() => {
    if (!isLoading && transaction) {
      window.print();
    }
  }, [isLoading, transaction]);

  if (isLoading || !transaction) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const client = transaction.client;
  const totalBiaya = 
    (transaction.bbnkb || 0) +
    (transaction.pkbPokok || 0) +
    (transaction.pkbDenda || 0) +
    (transaction.swdklljPokok || 0) +
    (transaction.swdklljDenda || 0) +
    (transaction.admSTNK || 0) +
    (transaction.admTNKB || 0) +
    (transaction.pnbpNopolPilihan || 0) +
    (transaction.pajakTerlambatNominal || 0) +
    (transaction.biayaProses || 0) +
    (transaction.biayaJasa || 0) +
    (transaction.biayaLainnya || 0);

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
          <h2 className="text-xl font-bold">KWITANSI / TANDA TERIMA</h2>
          <p className="text-sm text-gray-600">No. {transaction.noKwitansi}</p>
        </div>

        {/* Info Transaksi */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-bold mb-3 underline">DATA NASABAH</h3>
            <table className="text-sm w-full">
              <tbody>
                <tr>
                  <td className="font-semibold w-32">Nama Nasabah</td>
                  <td className="px-2">:</td>
                  <td>{transaction.snapshotNamaNasabah}</td>
                </tr>
                <tr>
                  <td className="font-semibold">No Rekening</td>
                  <td className="px-2">:</td>
                  <td>{client?.noRekening}</td>
                </tr>
                <tr>
                  <td className="font-semibold">Alamat</td>
                  <td className="px-2">:</td>
                  <td>{client?.alamat}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-bold mb-3 underline">DATA TRANSAKSI</h3>
            <table className="text-sm w-full">
              <tbody>
                <tr>
                  <td className="font-semibold w-32">Jenis Kwitansi</td>
                  <td className="px-2">:</td>
                  <td>{formatJenisKwitansi(transaction.jenisKwitansi)}</td>
                </tr>
                <tr>
                  <td className="font-semibold">Tanggal</td>
                  <td className="px-2">:</td>
                  <td>{format(new Date(transaction.tanggalKwitansi), "dd MMMM yyyy", { locale: undefined })}</td>
                </tr>
                <tr>
                  <td className="font-semibold">Tempat</td>
                  <td className="px-2">:</td>
                  <td>{transaction.tempatPembuatan}</td>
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
                <td className="font-mono font-bold">{transaction.noPolisi}</td>
                <td className="font-semibold w-32 pl-8">Jenis Kendaraan</td>
                <td className="px-2">:</td>
                <td>{transaction.jenisKendaraan}</td>
              </tr>
              <tr>
                <td className="font-semibold">Merk / Tahun</td>
                <td className="px-2">:</td>
                <td>{transaction.merkTahun}</td>
                <td className="font-semibold pl-8">No Kontrak</td>
                <td className="px-2">:</td>
                <td>{transaction.noKontrak}</td>
              </tr>
              <tr>
                <td className="font-semibold">No BPKB</td>
                <td className="px-2">:</td>
                <td>{transaction.noBPKB}</td>
                <td className="font-semibold pl-8">No Rangka</td>
                <td className="px-2">:</td>
                <td>{transaction.noRangka}</td>
              </tr>
              <tr>
                <td className="font-semibold">No Mesin</td>
                <td className="px-2">:</td>
                <td colSpan={4}>{transaction.noMesin}</td>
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
                <th className="border-r border-gray-400 p-2 text-left">URAIAN</th>
                <th className="p-2 text-right">JUMLAH (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {transaction.bbnkb > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">BBNKB</td>
                  <td className="p-2 text-right font-mono">{transaction.bbnkb.toLocaleString()}</td>
                </tr>
              )}
              {transaction.pkbPokok > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">PKB Pokok</td>
                  <td className="p-2 text-right font-mono">{transaction.pkbPokok.toLocaleString()}</td>
                </tr>
              )}
              {transaction.pkbDenda > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">PKB Denda</td>
                  <td className="p-2 text-right font-mono">{transaction.pkbDenda.toLocaleString()}</td>
                </tr>
              )}
              {transaction.swdklljPokok > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">SWDKLLJ Pokok</td>
                  <td className="p-2 text-right font-mono">{transaction.swdklljPokok.toLocaleString()}</td>
                </tr>
              )}
              {transaction.swdklljDenda > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">SWDKLLJ Denda</td>
                  <td className="p-2 text-right font-mono">{transaction.swdklljDenda.toLocaleString()}</td>
                </tr>
              )}
              {transaction.admSTNK > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">ADM STNK</td>
                  <td className="p-2 text-right font-mono">{transaction.admSTNK.toLocaleString()}</td>
                </tr>
              )}
              {transaction.admTNKB > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">ADM TNKB</td>
                  <td className="p-2 text-right font-mono">{transaction.admTNKB.toLocaleString()}</td>
                </tr>
              )}
              {transaction.biayaProses > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Biaya Proses</td>
                  <td className="p-2 text-right font-mono">{transaction.biayaProses.toLocaleString()}</td>
                </tr>
              )}
              {transaction.biayaJasa > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Biaya Jasa</td>
                  <td className="p-2 text-right font-mono">{transaction.biayaJasa.toLocaleString()}</td>
                </tr>
              )}
              {transaction.biayaLainnya > 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Biaya Lainnya</td>
                  <td className="p-2 text-right font-mono">{transaction.biayaLainnya.toLocaleString()}</td>
                </tr>
              )}
              <tr className="border-b border-gray-400 bg-gray-100 font-bold">
                <td className="border-r border-gray-400 p-2">TOTAL ESTIMASI</td>
                <td className="p-2 text-right font-mono">{totalBiaya.toLocaleString()}</td>
              </tr>
              {transaction.pembulatan !== 0 && (
                <tr className="border-b border-gray-400">
                  <td className="border-r border-gray-400 p-2">Pembulatan</td>
                  <td className="p-2 text-right font-mono">{transaction.pembulatan.toLocaleString()}</td>
                </tr>
              )}
              <tr className="bg-gray-200 font-bold text-lg">
                <td className="border-r border-gray-400 p-2">TOTAL AKHIR</td>
                <td className="p-2 text-right font-mono">{transaction.totalAkhir.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Catatan */}
        {transaction.keterangan && (
          <div className="mb-8">
            <h3 className="font-bold mb-2">KETERANGAN:</h3>
            <p className="text-sm border border-gray-400 p-2">{transaction.keterangan}</p>
          </div>
        )}

        {/* Tanda Tangan */}
        <div className="grid grid-cols-2 gap-8 mt-12">
          <div className="text-center">
            <p className="text-sm mb-12">Pemohon / Nasabah</p>
            <p className="border-t border-black pt-2 text-sm">({transaction.ttdPemohon || "____________________"})</p>
          </div>
          <div className="text-center">
            <p className="text-sm mb-12">Biro Jasa</p>
            <p className="border-t border-black pt-2 text-sm">({transaction.ttdBiroJasa || "____________________"})</p>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-gray-400 text-center text-xs text-gray-600">
          <p>Dokumen ini dicetak pada {format(new Date(), "dd MMMM yyyy 'pukul' HH:mm:ss")}</p>
        </div>
      </div>
    </div>
  );
}
