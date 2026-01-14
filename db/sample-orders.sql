-- ==============================================================
-- Sample Orders for User: 7d91d683-c0fd-47b7-83a7-1c7875b65f1b
-- Run these SQL statements in your database client (pgAdmin, DBeaver, etc.)
-- ==============================================================

-- First, get menu item IDs (run this to find available items)
-- SELECT id, name, price FROM menu_items LIMIT 5;

-- Delete existing orders for this user (optional)
DELETE FROM order_items WHERE order_id IN (
  SELECT id FROM orders WHERE user_id = '7d91d683-c0fd-47b7-83a7-1c7875b65f1b'
);
DELETE FROM orders WHERE user_id = '7d91d683-c0fd-47b7-83a7-1c7875b65f1b';

-- ==============================================================
-- ORDER 1: PREPARING (Active Order)
-- ==============================================================
INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
VALUES (
  'a1111111-1111-1111-1111-111111111111',
  'TABLE_12',
  '7d91d683-c0fd-47b7-83a7-1c7875b65f1b',
  'preparing',
  340000,
  'Không hành',
  2,
  '2938',
  NOW() - INTERVAL '30 minutes',
  NOW()
);

-- Order 1 Items (replace menu_item_id with actual IDs from your menu_items table)
INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
SELECT 
  'b1111111-1111-1111-1111-111111111111',
  'a1111111-1111-1111-1111-111111111111',
  id,
  1,
  price,
  'cooking',
  'Chín vừa',
  '[]'::jsonb
FROM menu_items LIMIT 1;

INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
SELECT 
  'b2222222-2222-2222-2222-222222222222',
  'a1111111-1111-1111-1111-111111111111',
  id,
  2,
  price,
  'queued',
  NULL,
  '[]'::jsonb
FROM menu_items OFFSET 1 LIMIT 1;

-- ==============================================================
-- ORDER 2: COMPLETED
-- ==============================================================
INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
VALUES (
  'a2222222-2222-2222-2222-222222222222',
  'TABLE_12',
  '7d91d683-c0fd-47b7-83a7-1c7875b65f1b',
  'completed',
  420000,
  NULL,
  1,
  '2045',
  NOW() - INTERVAL '2 days',
  NOW() - INTERVAL '2 days'
);

INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
SELECT 
  'b3333333-3333-3333-3333-333333333333',
  'a2222222-2222-2222-2222-222222222222',
  id,
  1,
  price,
  'served',
  NULL,
  '[]'::jsonb
FROM menu_items OFFSET 2 LIMIT 1;

INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
SELECT 
  'b4444444-4444-4444-4444-444444444444',
  'a2222222-2222-2222-2222-222222222222',
  id,
  2,
  price,
  'served',
  NULL,
  '[]'::jsonb
FROM menu_items OFFSET 3 LIMIT 1;

-- ==============================================================
-- ORDER 3: CANCELLED
-- ==============================================================
INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
VALUES (
  'a3333333-3333-3333-3333-333333333333',
  'TABLE_12',
  '7d91d683-c0fd-47b7-83a7-1c7875b65f1b',
  'cancelled',
  85000,
  'Khách đổi ý',
  1,
  '1992',
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '5 days'
);

INSERT INTO order_items (id, order_id, menu_item_id, quantity, price, status, notes, modifiers)
SELECT 
  'b5555555-5555-5555-5555-555555555555',
  'a3333333-3333-3333-3333-333333333333',
  id,
  1,
  price,
  'queued',
  NULL,
  '[]'::jsonb
FROM menu_items OFFSET 4 LIMIT 1;

-- ==============================================================
-- Verify the data
-- ==============================================================
SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at,
       COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
WHERE o.user_id = '7d91d683-c0fd-47b7-83a7-1c7875b65f1b'
GROUP BY o.id
ORDER BY o.created_at DESC;
