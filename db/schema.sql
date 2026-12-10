-- Initial schema for the zerkalo_dushanbe Neon database.
-- Already applied to Neon project flat-hall-29448710 (org-hidden-glitter-75617023, aws-eu-central-1).
-- All money is stored as integers in diram (1 somoni = 100 diram).

CREATE TYPE user_role AS ENUM ('owner','admin','master','client');
CREATE TYPE commission_type AS ENUM ('percent','per_m2','fixed');
CREATE TYPE order_source AS ENUM ('instagram','whatsapp','phone','website','referral');
CREATE TYPE order_status AS ENUM ('new','measuring','confirmed','production','installation','completed','cancelled');
CREATE TYPE client_type AS ENUM ('home','office','cafe','other');
CREATE TYPE product_type AS ENUM ('mirror','material');
CREATE TYPE product_unit AS ENUM ('m2','piece','m');
CREATE TYPE stock_movement_type AS ENUM ('in','consume','waste');
CREATE TYPE payment_type AS ENUM ('prepayment','full','master_payout');
CREATE TYPE payment_method AS ENUM ('cash','card','wallet');

CREATE TABLE users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  last_name text,
  phone text NOT NULL UNIQUE,
  email text,
  password_hash text,
  role user_role NOT NULL,
  commission_type commission_type,
  commission_value integer CHECK (commission_value >= 0),
  telegram_id bigint,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON COLUMN users.commission_value IS
  'fixed: diram per order; percent: basis points (3000 = 30%); per_m2: diram per m2. NULL with percent or per_m2: use the rate from settings (commission_percent, commission_per_m2)';
CREATE UNIQUE INDEX users_email_idx ON users (lower(email)) WHERE email IS NOT NULL;

CREATE TABLE clients (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  name text NOT NULL,
  phone text NOT NULL,
  address text,
  city text,
  client_type client_type,
  source order_source,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX clients_phone_idx ON clients(phone);

CREATE TABLE products (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  type product_type NOT NULL,
  color text,
  thickness_mm numeric(4,1),
  unit product_unit NOT NULL,
  buy_price bigint NOT NULL DEFAULT 0 CHECK (buy_price >= 0),
  sell_price bigint NOT NULL DEFAULT 0 CHECK (sell_price >= 0),
  low_stock_threshold numeric(12,3),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON COLUMN products.buy_price IS 'diram per unit';

CREATE SEQUENCE order_number_seq START 1001;
CREATE TABLE orders (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  number integer NOT NULL UNIQUE DEFAULT nextval('order_number_seq'),
  client_id integer NOT NULL REFERENCES clients(id),
  master_id integer REFERENCES users(id),
  source order_source NOT NULL,
  status order_status NOT NULL DEFAULT 'new',
  address text,
  design_note text,
  price_quoted bigint CHECK (price_quoted >= 0),
  price_final bigint CHECK (price_final >= 0),
  master_commission_type commission_type,
  master_commission_value integer,
  scheduled_at timestamptz,
  completed_at timestamptz,
  cancel_reason text,
  created_by integer REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'cancelled' OR cancel_reason IS NOT NULL)
);
ALTER SEQUENCE order_number_seq OWNED BY orders.number;
COMMENT ON COLUMN orders.master_commission_value IS 'snapshot of master commission when assigned, so old orders keep their numbers';
CREATE INDEX orders_status_idx ON orders(status);
CREATE INDEX orders_master_idx ON orders(master_id, scheduled_at);
CREATE INDEX orders_client_idx ON orders(client_id);

CREATE TABLE order_items (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id integer REFERENCES products(id),
  width_cm numeric(8,1),
  height_cm numeric(8,1),
  area_m2 numeric(10,3),
  qty integer NOT NULL DEFAULT 1 CHECK (qty > 0),
  unit_price bigint CHECK (unit_price >= 0)
);
CREATE INDEX order_items_order_idx ON order_items(order_id);

CREATE TABLE measurements (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  master_id integer REFERENCES users(id),
  data jsonb NOT NULL DEFAULT '{}',
  photos text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX measurements_order_idx ON measurements(order_id);

CREATE TABLE stock_movements (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id integer NOT NULL REFERENCES products(id),
  order_id integer REFERENCES orders(id),
  type stock_movement_type NOT NULL,
  qty numeric(12,3) NOT NULL CHECK (qty > 0),
  unit_cost bigint NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  created_by integer REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX stock_movements_product_idx ON stock_movements(product_id);
CREATE INDEX stock_movements_order_idx ON stock_movements(order_id);

CREATE TABLE expenses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id integer REFERENCES orders(id),
  category text NOT NULL,
  amount bigint NOT NULL CHECK (amount >= 0),
  note text,
  created_by integer REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX expenses_order_idx ON expenses(order_id);

CREATE TABLE payments (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id integer NOT NULL REFERENCES orders(id),
  type payment_type NOT NULL,
  method payment_method NOT NULL,
  amount bigint NOT NULL CHECK (amount > 0),
  received_by integer REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_order_idx ON payments(order_id);

-- Keys used by the app: commission_percent (basis points), commission_per_m2 (diram per m2).
CREATE TABLE settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Stock balance = in - consume - waste. Never store the balance by hand.
CREATE VIEW stock_balance AS
SELECT p.id AS product_id, p.name, p.unit, p.low_stock_threshold,
       COALESCE(SUM(CASE WHEN m.type = 'in' THEN m.qty ELSE -m.qty END), 0) AS balance
FROM products p
LEFT JOIN stock_movements m ON m.product_id = p.id
GROUP BY p.id;

-- Order money formula from the roadmap (also in src/lib/finance.ts):
--   cost   = materials (qty x unit_cost) + other expenses
--   gross  = received - cost
--   master = gross x percent (or m2 x rate, or a fixed amount)
--   net    = gross - master
CREATE VIEW order_finance AS
WITH mat AS (
  SELECT order_id, SUM(qty * unit_cost) AS material_cost
  FROM stock_movements
  WHERE order_id IS NOT NULL AND type IN ('consume','waste')
  GROUP BY order_id
), exp AS (
  SELECT order_id, SUM(amount) AS other_expenses
  FROM expenses WHERE order_id IS NOT NULL GROUP BY order_id
), pay AS (
  SELECT order_id,
         SUM(amount) FILTER (WHERE type IN ('prepayment','full')) AS received,
         SUM(amount) FILTER (WHERE type = 'master_payout') AS paid_to_master
  FROM payments GROUP BY order_id
), area AS (
  SELECT order_id, SUM(area_m2 * qty) AS total_m2 FROM order_items GROUP BY order_id
), base AS (
  SELECT o.id AS order_id, o.number, o.status, o.master_id,
         o.master_commission_type, o.master_commission_value,
         COALESCE(pay.received, 0) AS received,
         ROUND(COALESCE(mat.material_cost, 0)) AS material_cost,
         COALESCE(exp.other_expenses, 0) AS other_expenses,
         COALESCE(area.total_m2, 0) AS total_m2,
         COALESCE(pay.paid_to_master, 0) AS paid_to_master
  FROM orders o
  LEFT JOIN mat ON mat.order_id = o.id
  LEFT JOIN exp ON exp.order_id = o.id
  LEFT JOIN pay ON pay.order_id = o.id
  LEFT JOIN area ON area.order_id = o.id
), calc AS (
  SELECT *, material_cost + other_expenses AS total_cost,
         received - material_cost - other_expenses AS gross_profit
  FROM base
)
SELECT *,
  ROUND(CASE master_commission_type
    WHEN 'percent' THEN GREATEST(gross_profit, 0) * master_commission_value / 10000.0
    WHEN 'per_m2' THEN total_m2 * master_commission_value
    WHEN 'fixed' THEN master_commission_value
    ELSE 0 END) AS master_share,
  gross_profit - ROUND(CASE master_commission_type
    WHEN 'percent' THEN GREATEST(gross_profit, 0) * master_commission_value / 10000.0
    WHEN 'per_m2' THEN total_m2 * master_commission_value
    WHEN 'fixed' THEN master_commission_value
    ELSE 0 END) AS net_profit
FROM calc;
