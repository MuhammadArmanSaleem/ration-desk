-- Ration Desk database schema (Level 2).
-- Run this once in the Neon SQL Editor, or with psql, against the production branch.
-- Safe to run again: it never drops a table and never erases saved rows.

CREATE TABLE IF NOT EXISTS families (
  cnic       TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,
  area       TEXT NOT NULL CHECK (area IN ('Naya Nazimabad', 'Orangi', 'Korangi', 'Lyari', 'Malir')),
  members    INTEGER NOT NULL CHECK (members BETWEEN 1 AND 20),
  income     INTEGER NOT NULL CHECK (income >= 0),
  status     TEXT NOT NULL CHECK (status IN ('eligible', 'review', 'not_eligible')),
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS stock (
  item     TEXT PRIMARY KEY CHECK (item IN ('flour', 'rice', 'sugar', 'oil', 'daal')),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
);

CREATE TABLE IF NOT EXISTS rations (
  slip  TEXT PRIMARY KEY,
  cnic  TEXT NOT NULL,
  date  TEXT NOT NULL,
  month TEXT NOT NULL,
  area  TEXT CHECK (area IS NULL OR area IN ('Naya Nazimabad', 'Orangi', 'Korangi', 'Lyari', 'Malir')),
  flour INTEGER NOT NULL CHECK (flour >= 0),
  rice  INTEGER NOT NULL CHECK (rice >= 0),
  sugar INTEGER NOT NULL CHECK (sugar >= 0),
  oil   INTEGER NOT NULL CHECK (oil >= 0),
  daal  INTEGER NOT NULL CHECK (daal >= 0)
);

CREATE TABLE IF NOT EXISTS slip_counter (
  only_row BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (only_row),
  value    INTEGER NOT NULL DEFAULT 0 CHECK (value >= 0)
);

CREATE INDEX IF NOT EXISTS rations_month_idx ON rations (month);
CREATE INDEX IF NOT EXISTS rations_cnic_idx ON rations (cnic);

INSERT INTO stock (item, quantity)
VALUES
  ('flour', 0),
  ('rice', 0),
  ('sugar', 0),
  ('oil', 0),
  ('daal', 0)
ON CONFLICT (item) DO NOTHING;

INSERT INTO slip_counter (only_row, value)
VALUES (TRUE, 0)
ON CONFLICT (only_row) DO NOTHING;
