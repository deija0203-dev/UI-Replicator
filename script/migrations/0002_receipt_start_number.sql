
BEGIN;

-- Menambahkan batas awal penomoran jika kolom belum tersedia.
ALTER TABLE receipt_sequences
ADD COLUMN IF NOT EXISTS start_number INTEGER NOT NULL DEFAULT 0;

-- Menetapkan batas khusus untuk kwitansi ADR tahun 2026.
UPDATE receipt_sequences
SET start_number = 2618,
    last_number = 2618
WHERE prefix = 'ADR'
  AND year = 2026;

COMMIT;
