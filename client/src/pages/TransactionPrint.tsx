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

  const formatNumber = (num: number) => num.toLocaleString('id-ID');

  return (
    <div style={{ 
      width: '80mm', 
      maxWidth: '80mm',
      margin: '0 auto',
      padding: '3mm',
      fontFamily: 'monospace',
      fontSize: '9px',
      lineHeight: '1.3',
      backgroundColor: 'white'
    }}>
      <style>{`
        @media print {
          @page { 
            size: 80mm auto;
            margin: 2mm;
          }
          body { 
            margin: 0; 
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
        .receipt-line {
          border-bottom: 1px dashed #000;
          margin: 4px 0;
        }
        .receipt-double-line {
          border-bottom: 2px solid #000;
          margin: 4px 0;
        }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <div style={{ fontWeight: 'bold', fontSize: '12px' }}>PT BIRU KHATULISTIWA ABADI</div>
        <div style={{ fontSize: '8px' }}>Jl. Lapangan No. 11 RT.03 RW.02</div>
        <div style={{ fontSize: '8px' }}>Kel. Kranji Kec. Bekasi Barat</div>
        <div style={{ fontSize: '8px' }}>Kota Bekasi, 17135</div>
        <div style={{ fontSize: '8px' }}>Tlp. 081297241340</div>
      </div>

      <div className="receipt-double-line"></div>

      {/* Title */}
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '11px', margin: '6px 0' }}>
        KWITANSI
      </div>
      <div style={{ textAlign: 'center', fontSize: '9px', marginBottom: '6px' }}>
        {transaction.noKwitansi}
      </div>

      <div className="receipt-line"></div>

      {/* Info */}
      <div style={{ marginBottom: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Tanggal</span>
          <span>{format(new Date(transaction.tanggalKwitansi), "dd/MM/yy")}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Proses</span>
          <span style={{ textAlign: 'right', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{transaction.service?.namaProses || "-"}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Nasabah</span>
          <span style={{ textAlign: 'right', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{transaction.snapshotNamaNasabah}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>No Polisi</span>
          <span>{transaction.noPolisi}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Kendaraan</span>
          <span style={{ textAlign: 'right', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{transaction.merkTahun}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Jenis</span>
          <span>{transaction.jenisKendaraan}</span>
        </div>
      </div>

      <div className="receipt-line"></div>

      {/* Rincian Biaya */}
      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>RINCIAN BIAYA:</div>
      
      {transaction.bbnkb > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>BBNKB</span>
          <span>{formatNumber(transaction.bbnkb)}</span>
        </div>
      )}
      {transaction.pkbPokok > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>PKB Pokok</span>
          <span>{formatNumber(transaction.pkbPokok)}</span>
        </div>
      )}
      {transaction.pkbDenda > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>PKB Denda</span>
          <span>{formatNumber(transaction.pkbDenda)}</span>
        </div>
      )}
      {transaction.swdklljPokok > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>SWDKLLJ Pokok</span>
          <span>{formatNumber(transaction.swdklljPokok)}</span>
        </div>
      )}
      {transaction.swdklljDenda > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>SWDKLLJ Denda</span>
          <span>{formatNumber(transaction.swdklljDenda)}</span>
        </div>
      )}
      {transaction.admSTNK > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>ADM STNK</span>
          <span>{formatNumber(transaction.admSTNK)}</span>
        </div>
      )}
      {transaction.admTNKB > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>ADM TNKB</span>
          <span>{formatNumber(transaction.admTNKB)}</span>
        </div>
      )}
      {transaction.pnbpNopolPilihan > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>PNBP Nopol</span>
          <span>{formatNumber(transaction.pnbpNopolPilihan)}</span>
        </div>
      )}
      {transaction.pajakTerlambatNominal > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Pajak Terlambat</span>
          <span>{formatNumber(transaction.pajakTerlambatNominal)}</span>
        </div>
      )}

      <div className="receipt-line"></div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
        <span>Jml Pajak</span>
        <span>{formatNumber(jumlahPajak)}</span>
      </div>

      <div className="receipt-line"></div>

      {transaction.biayaProses > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Biaya Proses</span>
          <span>{formatNumber(transaction.biayaProses)}</span>
        </div>
      )}
      {transaction.biayaJasa > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Biaya Jasa</span>
          <span>{formatNumber(transaction.biayaJasa)}</span>
        </div>
      )}
      {transaction.biayaLainnya > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Biaya Lainnya</span>
          <span>{formatNumber(transaction.biayaLainnya)}</span>
        </div>
      )}

      <div className="receipt-line"></div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Total Estimasi</span>
        <span>{formatNumber(transaction.totalEstimasi || 0)}</span>
      </div>
      {transaction.pembulatan !== 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Pembulatan</span>
          <span>{formatNumber(transaction.pembulatan)}</span>
        </div>
      )}

      <div className="receipt-double-line"></div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '11px' }}>
        <span>TOTAL</span>
        <span>Rp {formatNumber(transaction.totalAkhir || 0)}</span>
      </div>

      <div className="receipt-double-line"></div>

      {/* Keterangan */}
      {transaction.keterangan && (
        <div style={{ marginTop: '6px', fontSize: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>Ket: </span>{transaction.keterangan}
        </div>
      )}

      {/* Note */}
      <div style={{ marginTop: '8px', fontSize: '7px', textAlign: 'center' }}>
        *Biaya estimasi, selisih akan
      </div>
      <div style={{ fontSize: '7px', textAlign: 'center' }}>
        dikembalikan/ditagihkan*
      </div>

      {/* Footer */}
      <div style={{ marginTop: '12px', textAlign: 'center', fontSize: '8px' }}>
        <div>Terima Kasih</div>
        <div style={{ marginTop: '15px' }}>
          ________________________
        </div>
        <div style={{ marginTop: '2px' }}>TTD</div>
      </div>

      <div style={{ marginTop: '10px', textAlign: 'center', fontSize: '7px' }}>
        {format(new Date(), "dd/MM/yyyy HH:mm")}
      </div>
    </div>
  );
}
