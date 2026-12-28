-- Initial schema for the finance assistant.
-- Apply only after configuring a private DATABASE_URL and reviewing migrations.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE activity_scope AS ENUM ('studio', 'truck', 'personal');
CREATE TYPE transaction_kind AS ENUM ('income', 'expense');
CREATE TYPE payable_status AS ENUM ('open', 'partially_paid', 'paid', 'cancelled');

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind transaction_kind NOT NULL,
  description TEXT NOT NULL,
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
  activity activity_scope,
  occurred_on DATE NOT NULL,
  source_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description TEXT NOT NULL,
  expected_amount_cents BIGINT NOT NULL CHECK (expected_amount_cents > 0),
  due_on DATE NOT NULL,
  activity activity_scope,
  status payable_status NOT NULL DEFAULT 'open',
  recurrence_key TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payable_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payable_id UUID NOT NULL REFERENCES payables(id) ON DELETE RESTRICT,
  paid_amount_cents BIGINT NOT NULL CHECK (paid_amount_cents > 0),
  paid_on DATE NOT NULL,
  source_activity activity_scope,
  adjustment_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS transactions_occurred_on_idx ON transactions(occurred_on);
CREATE INDEX IF NOT EXISTS payables_due_on_status_idx ON payables(due_on, status);
CREATE INDEX IF NOT EXISTS payable_payments_payable_id_idx ON payable_payments(payable_id);
