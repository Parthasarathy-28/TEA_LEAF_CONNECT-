const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// Get Orders for user role
router.get('/', verifyToken, async (req, res) => {
  try {
    let sql = `
      SELECT o.*, 
             t.grade, t.tea_type, t.estate_name, t.district,
             b.name as buyer_name, b.email as buyer_email, b.phone as buyer_phone,
             f.name as farmer_name, f.phone as farmer_phone
      FROM orders o
      JOIN tea_lots t ON o.tea_lot_id = t.id
      JOIN users b ON o.buyer_id = b.id
      JOIN users f ON o.farmer_id = f.id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role === 'farmer') {
      sql += ` AND o.farmer_id = ?`;
      params.push(req.user.id);
    } else if (req.user.role === 'buyer') {
      sql += ` AND o.buyer_id = ?`;
      params.push(req.user.id);
    } // Admin sees all

    sql += ` ORDER BY o.created_at DESC`;

    const orders = await dbQuery.all(sql, params);
    return res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return res.status(500).json({ message: 'Failed to fetch orders.' });
  }
});

// Create Order (Buyer)
router.post('/', verifyToken, requireRole('buyer'), async (req, res) => {
  try {
    const { tea_lot_id, quantity_kg, pickup_date, payment_method } = req.body;

    if (!tea_lot_id || !quantity_kg) {
      return res.status(400).json({ message: 'Tea lot and quantity are required.' });
    }

    const lot = await dbQuery.get('SELECT * FROM tea_lots WHERE id = ?', [tea_lot_id]);
    if (!lot) {
      return res.status(404).json({ message: 'Tea lot not found.' });
    }

    if (lot.quantity_kg < quantity_kg) {
      return res.status(400).json({ message: `Only ${lot.quantity_kg} kg available in this lot.` });
    }

    const unitPrice = lot.price_per_kg;
    const totalAmount = Number(quantity_kg) * unitPrice;

    const result = await dbQuery.run(
      `INSERT INTO orders 
       (buyer_id, farmer_id, tea_lot_id, quantity_kg, unit_price, total_amount, payment_method, pickup_date, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        lot.farmer_id,
        lot.id,
        Number(quantity_kg),
        unitPrice,
        totalAmount,
        payment_method || 'Bank Transfer',
        pickup_date || new Date().toISOString().split('T')[0],
        'pending'
      ]
    );

    // Update remaining lot quantity or mark reserved/sold
    const remaining = lot.quantity_kg - Number(quantity_kg);
    const newStatus = remaining <= 0 ? 'sold' : 'available';
    await dbQuery.run('UPDATE tea_lots SET quantity_kg = ?, status = ? WHERE id = ?', [remaining, newStatus, lot.id]);

    const newOrder = await dbQuery.get('SELECT * FROM orders WHERE id = ?', [result.id]);
    return res.status(201).json({ message: 'Order placed successfully!', order: newOrder });
  } catch (error) {
    console.error('Error placing order:', error);
    return res.status(500).json({ message: 'Failed to place order.' });
  }
});

// Update Order Status (Farmer or Admin or Buyer for cancellation)
router.patch('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await dbQuery.get('SELECT * FROM orders WHERE id = ?', [req.params.id]);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Role permission check
    if (req.user.role === 'farmer' && order.farmer_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized for this order.' });
    }
    if (req.user.role === 'buyer' && order.buyer_id !== req.user.id && status !== 'cancelled') {
      return res.status(403).json({ message: 'Not authorized for this operation.' });
    }

    await dbQuery.run('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.json({ message: `Order status updated to ${status}.` });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update order status.' });
  }
});

// Buyer Requests (Inquiries)
router.post('/requests', verifyToken, requireRole('buyer'), async (req, res) => {
  try {
    const { tea_lot_id, quantity_requested, offered_price_per_kg, message } = req.body;

    const result = await dbQuery.run(
      `INSERT INTO buyer_requests (buyer_id, tea_lot_id, quantity_requested, offered_price_per_kg, message, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [req.user.id, tea_lot_id, quantity_requested, offered_price_per_kg, message || '']
    );

    return res.status(201).json({ message: 'Purchase request sent to farmer!' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to send request.' });
  }
});

router.get('/requests', verifyToken, async (req, res) => {
  try {
    let sql = `
      SELECT r.*, t.estate_name, t.grade, t.tea_type, t.price_per_kg as original_price,
             b.name as buyer_name, b.phone as buyer_phone, b.email as buyer_email
      FROM buyer_requests r
      JOIN tea_lots t ON r.tea_lot_id = t.id
      JOIN users b ON r.buyer_id = b.id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role === 'farmer') {
      sql += ` AND t.farmer_id = ?`;
      params.push(req.user.id);
    } else if (req.user.role === 'buyer') {
      sql += ` AND r.buyer_id = ?`;
      params.push(req.user.id);
    }

    sql += ` ORDER BY r.created_at DESC`;
    const requests = await dbQuery.all(sql, params);
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch requests.' });
  }
});

router.patch('/requests/:id/status', verifyToken, requireRole('farmer', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    await dbQuery.run('UPDATE buyer_requests SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.json({ message: `Request ${status}` });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update request.' });
  }
});

module.exports = router;
