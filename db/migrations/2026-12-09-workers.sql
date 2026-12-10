-- Workers form in the admin cabinet (2026-12-09).
-- Run each statement on its own: a new enum value cannot be used in the transaction that adds it.

-- 1. Surname and e-mail for users.
ALTER TABLE users ADD COLUMN last_name text, ADD COLUMN email text;
CREATE UNIQUE INDEX users_email_idx ON users (lower(email)) WHERE email IS NOT NULL;

-- 2. Third way to pay a worker: a fixed amount per order.
ALTER TYPE commission_type ADD VALUE IF NOT EXISTS 'fixed';

COMMENT ON COLUMN users.commission_value IS
  'fixed: diram per order; percent: basis points (3000 = 30%); per_m2: diram per m2. NULL with percent or per_m2: use the rate from settings (commission_percent, commission_per_m2)';

-- 3. Order money formula: fixed = the amount itself (same change in src/lib/finance.ts).
CREATE OR REPLACE VIEW order_finance AS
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
