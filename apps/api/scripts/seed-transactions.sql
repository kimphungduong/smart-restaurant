-- Seed Payment Transactions for user: 3dcbed5a-70c0-4d01-ab49-71484b9e7bea
-- Run this script in your PostgreSQL database

-- First, let's create some sample orders for this user (if they don't exist)
-- These will be referenced by the payment transactions

-- Insert sample orders
INSERT INTO orders (id, table_id, user_id, status, total_amount, notes, guest_count, order_number, created_at, updated_at)
VALUES 
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'table-1', '3dcbed5a-70c0-4d01-ab49-71484b9e7bea', 'completed', 185000.00, 'Đơn hàng #1', 2, 'ORD-001', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days'),
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'table-2', '3dcbed5a-70c0-4d01-ab49-71484b9e7bea', 'completed', 320000.00, 'Đơn hàng #2', 4, 'ORD-002', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'table-3', '3dcbed5a-70c0-4d01-ab49-71484b9e7bea', 'completed', 95000.00, 'Đơn hàng #3', 1, 'ORD-003', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
  ('d4e5f6a7-b8c9-0123-def0-234567890123', 'table-1', '3dcbed5a-70c0-4d01-ab49-71484b9e7bea', 'completed', 450000.00, 'Đơn hàng #4 - Tiệc sinh nhật', 6, 'ORD-004', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),
  ('e5f6a7b8-c9d0-1234-ef01-345678901234', 'table-4', '3dcbed5a-70c0-4d01-ab49-71484b9e7bea', 'completed', 275000.00, 'Đơn hàng #5', 3, 'ORD-005', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- Insert payment transactions
INSERT INTO payment_transactions (
  id, 
  user_id, 
  order_id, 
  method, 
  amount, 
  currency, 
  status, 
  transaction_id, 
  payment_url, 
  description, 
  customer_info, 
  metadata,
  created_at, 
  updated_at,
  verified_at
)
VALUES 
  -- Transaction 1: MOMO - Success
  (
    gen_random_uuid(),
    '3dcbed5a-70c0-4d01-ab49-71484b9e7bea',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'MOMO',
    185000.00,
    'VND',
    'SUCCESS',
    'MOMO_TXN_' || EXTRACT(EPOCH FROM NOW())::text || '_001',
    NULL,
    'Thanh toán đơn hàng ORD-001 qua MoMo',
    '{"name": "Thanh Ngân", "email": "tngan@gmail.com", "phone": "0912345678"}',
    '{"orderNumber": "ORD-001", "tableNumber": "1"}',
    NOW() - INTERVAL '7 days',
    NOW() - INTERVAL '7 days',
    NOW() - INTERVAL '7 days'
  ),
  
  -- Transaction 2: CASH - Success
  (
    gen_random_uuid(),
    '3dcbed5a-70c0-4d01-ab49-71484b9e7bea',
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'CASH',
    320000.00,
    'VND',
    'SUCCESS',
    'CASH_TXN_' || EXTRACT(EPOCH FROM NOW())::text || '_002',
    NULL,
    'Thanh toán tiền mặt đơn hàng ORD-002',
    '{"name": "Thanh Ngân", "email": "tngan@gmail.com", "phone": "0912345678"}',
    '{"orderNumber": "ORD-002", "tableNumber": "2", "receivedBy": "Nhân viên A"}',
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '5 days',
    NOW() - INTERVAL '5 days'
  ),
  
  -- Transaction 3: BANK_TRANSFER - Success
  (
    gen_random_uuid(),
    '3dcbed5a-70c0-4d01-ab49-71484b9e7bea',
    'c3d4e5f6-a7b8-9012-cdef-123456789012',
    'BANK_TRANSFER',
    95000.00,
    'VND',
    'SUCCESS',
    'BANK_TXN_' || EXTRACT(EPOCH FROM NOW())::text || '_003',
    NULL,
    'Chuyển khoản ngân hàng đơn hàng ORD-003',
    '{"name": "Thanh Ngân", "email": "tngan@gmail.com", "phone": "0912345678"}',
    '{"orderNumber": "ORD-003", "tableNumber": "3", "bankName": "Vietcombank"}',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '3 days'
  ),
  
  -- Transaction 4: MOMO - Success (large amount)
  (
    gen_random_uuid(),
    '3dcbed5a-70c0-4d01-ab49-71484b9e7bea',
    'd4e5f6a7-b8c9-0123-def0-234567890123',
    'MOMO',
    450000.00,
    'VND',
    'SUCCESS',
    'MOMO_TXN_' || EXTRACT(EPOCH FROM NOW())::text || '_004',
    NULL,
    'Thanh toán tiệc sinh nhật đơn hàng ORD-004',
    '{"name": "Thanh Ngân", "email": "tngan@gmail.com", "phone": "0912345678"}',
    '{"orderNumber": "ORD-004", "tableNumber": "1", "occasion": "Birthday"}',
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '2 days'
  ),
  
  -- Transaction 5: CASH - Pending (recent)
  (
    gen_random_uuid(),
    '3dcbed5a-70c0-4d01-ab49-71484b9e7bea',
    'e5f6a7b8-c9d0-1234-ef01-345678901234',
    'CASH',
    275000.00,
    'VND',
    'PENDING',
    'CASH_TXN_' || EXTRACT(EPOCH FROM NOW())::text || '_005',
    NULL,
    'Thanh toán tiền mặt đơn hàng ORD-005 (chờ xác nhận)',
    '{"name": "Thanh Ngân", "email": "tngan@gmail.com", "phone": "0912345678"}',
    '{"orderNumber": "ORD-005", "tableNumber": "4"}',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '1 day',
    NULL
  );

-- Verify the inserted data
SELECT 
  pt.id,
  pt.transaction_id,
  pt.method,
  pt.amount,
  pt.status,
  pt.description,
  pt.created_at
FROM payment_transactions pt
WHERE pt.user_id = '3dcbed5a-70c0-4d01-ab49-71484b9e7bea'
ORDER BY pt.created_at DESC;
