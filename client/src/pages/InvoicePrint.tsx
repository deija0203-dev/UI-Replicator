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
        TANDA TERIMA / INVOICE
      </div>
      <div style={{ textAlign: 'center', fontSize: '9px', marginBottom: '6px' }}>
        {invoice.noInvoice}
      </div>

      <div className="receipt-line"></div>

      {/* Info */}
      <div style={{ marginBottom: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Tanggal</span>
          <span>{format(new Date(invoice.tanggalInvoice), "dd/MM/yy")}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Nasabah</span>
          <span style={{ textAlign: 'right', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx.snapshotNamaNasabah}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>No Polisi</span>
          <span>{tx.noPolisi}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Kendaraan</span>
          <span style={{ textAlign: 'right', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx.merkTahun}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Proses</span>
          <span style={{ textAlign: 'right', maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx.snapshotNamaProses}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Ref Kwitansi</span>
          <span style={{ fontSize: '8px' }}>{tx.noKwitansi}</span>
        </div>
      </div>

      <div className="receipt-line"></div>

      {/* Rincian Biaya Realisasi */}
      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>BIAYA REALISASI:</div>
      
      {(invoice.bpkbActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>BPKB</span>
          <span>{formatNumber(invoice.bpkbActual || 0)}</span>
        </div>
      )}
      {(invoice.pkbActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>PKB</span>
          <span>{formatNumber(invoice.pkbActual || 0)}</span>
        </div>
      )}
      {(invoice.swdkljActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>SWDKLLJ</span>
          <span>{formatNumber(invoice.swdkljActual || 0)}</span>
        </div>
      )}
      {(invoice.dendaActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Denda</span>
          <span>{formatNumber(invoice.dendaActual || 0)}</span>
        </div>
      )}
      {(invoice.admSTNKActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>ADM STNK</span>
          <span>{formatNumber(invoice.admSTNKActual || 0)}</span>
        </div>
      )}
      {(invoice.admTNKBActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>ADM TNKB</span>
          <span>{formatNumber(invoice.admTNKBActual || 0)}</span>
        </div>
      )}
      {(invoice.pnbpNopolPilihanActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>PNBP Nopol</span>
          <span>{formatNumber(invoice.pnbpNopolPilihanActual || 0)}</span>
        </div>
      )}
      {(invoice.pajakTerlambatActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Pajak Terlambat</span>
          <span>{formatNumber(invoice.pajakTerlambatActual || 0)}</span>
        </div>
      )}
      {(invoice.biayaProsesActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Biaya Proses</span>
          <span>{formatNumber(invoice.biayaProsesActual || 0)}</span>
        </div>
      )}
      {(invoice.biayaLainnyaActual || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Biaya Lainnya</span>
          <span>{formatNumber(invoice.biayaLainnyaActual || 0)}</span>
        </div>
      )}
      {(invoice.kertasGesek || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Kertas Gesek</span>
          <span>{formatNumber(invoice.kertasGesek || 0)}</span>
        </div>
      )}
      {(invoice.legalitirCF || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Legalitir CF</span>
          <span>{formatNumber(invoice.legalitirCF || 0)}</span>
        </div>
      )}
      {(invoice.jasaBCC || 0) > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Jasa BCC</span>
          <span>{formatNumber(invoice.jasaBCC || 0)}</span>
        </div>
      )}

      <div className="receipt-line"></div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
        <span>Total Realisasi</span>
        <span>{formatNumber(invoice.totalRealisasi || invoice.totalInvoice || 0)}</span>
      </div>

      <div className="receipt-double-line"></div>

      {/* Summary */}
      <div style={{ marginBottom: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Estimasi</span>
          <span>{formatNumber(invoice.totalEstimasi || tx.totalAkhir || 0)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Realisasi</span>
          <span>{formatNumber(invoice.totalRealisasi || invoice.totalInvoice || 0)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
          <span>Selisih {invoice.selisih > 0 ? "(KB)" : invoice.selisih < 0 ? "(LB)" : ""}</span>
          <span>{formatNumber(Math.abs(invoice.selisih || 0))}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>DP Diterima</span>
          <span>{formatNumber(tx.dpAmount || invoice.pembayaran || 0)}</span>
        </div>
      </div>

      <div className="receipt-double-line"></div>

      {/* Status */}
      <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '11px', margin: '6px 0' }}>
        STATUS: {invoice.status === "LUNAS" ? "LUNAS" : "BELUM LUNAS"}
      </div>

      {/* Documents */}
      {(invoice.dokumenKTP || invoice.dokumenBPKB || invoice.dokumenSTNK) && (
        <div style={{ marginTop: '6px', fontSize: '8px' }}>
          <div style={{ fontWeight: 'bold' }}>Dokumen:</div>
          <div>
            {invoice.dokumenKTP && `KTP:${invoice.dokumenKTP} `}
            {invoice.dokumenBPKB && `BPKB:${invoice.dokumenBPKB} `}
            {invoice.dokumenSTNK && `STNK:${invoice.dokumenSTNK}`}
          </div>
        </div>
      )}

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
