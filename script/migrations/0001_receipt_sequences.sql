-- Run this once against the existing PostgreSQL database before deploying
-- the application code that uses receipt_sequences.
-- The transaction makes table creation and backfill atomic.

BEGIN;

CREATE TABLE IF NOT EXISTS receipt_sequences (
  prefix TEXT NOT NULL,
  year INTEGER NOT NULL,
  last_number INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT receipt_sequences_pk PRIMARY KEY (prefix, year)
);

-- Seed each prefix/year counter from the highest currently existing receipt.
-- After this backfill, deleting a transaction will not lower the counter.
INSERT INTO receipt_sequences (prefix, year, last_number)
SELECT
  split_part(no_kwitansi, '-', 1) AS prefix,
  split_part(no_kwitansi, '-', 2)::INTEGER AS year,
  MAX(split_part(no_kwitansi, '-', 3)::INTEGER) AS last_number
FROM transactions
WHERE no_kwitansi ~ '^[A-Za-z0-9]+-[0-9]{4}-[0-9]+$'
GROUP BY
  split_part(no_kwitansi, '-', 1),
  split_part(no_kwitansi, '-', 2)::INTEGER
ON CONFLICT (prefix, year)
DO UPDATE SET last_number = GREATEST(
  receipt_sequences.last_number,
  EXCLUDED.last_number
);

COMMIT;
