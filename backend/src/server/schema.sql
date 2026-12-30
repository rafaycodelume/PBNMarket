CREATE TABLE IF NOT EXISTS orders (
  ref text PRIMARY KEY,
  provider text NOT NULL,
  provider_id text,
  payment_id text,
  test boolean NOT NULL,
  status text NOT NULL,
  fulfilment text NOT NULL,
  total_cents integer NOT NULL,
  refunded_cents integer NOT NULL DEFAULT 0,
  lines jsonb NOT NULL,
  customer jsonb NOT NULL,
  created_at timestamptz NOT NULL,
  paid_at timestamptz,
  email_sent_at timestamptz,
  email_claimed_at timestamptz,
  email_id text
);
CREATE UNIQUE INDEX IF NOT EXISTS orders_provider_id_idx ON orders (provider, provider_id) WHERE provider_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS orders_payment_id_idx ON orders (provider, payment_id);
CREATE INDEX IF NOT EXISTS orders_status_created_idx ON orders (test, status, created_at DESC);
CREATE TABLE IF NOT EXISTS admin_login_failures (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip text NOT NULL,
  at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_login_failures_at_idx ON admin_login_failures (at);
