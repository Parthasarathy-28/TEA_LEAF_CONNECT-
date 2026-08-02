const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// Get factory products catalog
router.get('/products', async (req, res) => {
  try {
    const { factory_id, tea_type, town } = req.query;
    let sql = 'SELECT * FROM factory_products WHERE 1=1';
    const params = [];

    if (factory_id) {
      sql += ' AND factory_id = ?';
      params.push(factory_id);
    }
    if (tea_type && tea_type !== 'all') {
      sql += ' AND tea_type = ?';
      params.push(tea_type);
    }
    if (town && town !== 'all') {
      sql += ' AND town = ?';
      params.push(town);
    }

    sql += ' ORDER BY created_at DESC';
    const products = await dbQuery.all(sql, params);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch factory products catalog', error: error.message });
  }
});

// Buyer places order from Factory
router.post('/', verifyToken, async (req, res) => {
  try {
    const { product_id, quantity_kg, packaging_type, delivery_address } = req.body;
    if (!product_id || !quantity_kg || !delivery_address) {
      return res.status(400).json({ message: 'Product, quantity in kg, and delivery address are required.' });
    }

    const product = await dbQuery.get('SELECT * FROM factory_products WHERE id = ?', [product_id]);
    if (!product) {
      return res.status(404).json({ message: 'Selected factory product not found' });
    }

    const qty = parseFloat(quantity_kg);
    const subtotal = qty * product.price_per_kg;

    // Calculate packaging cost based on selected option
    const pType = packaging_type || 'Box';
    let packaging_rate = 40; // Box by default
    if (pType === 'Tin') packaging_rate = 80;
    if (pType === 'Cover') packaging_rate = 15;

    const packaging_cost = Math.ceil(qty / 5) * packaging_rate; // per 5kg pack estimate
    const delivery_fee = 150; // standard flat delivery fee for buyer parcel
    const total_amount = subtotal + packaging_cost + delivery_fee;

    const buyer_id = req.user.id;
    const buyer_name = req.user.name;

    const result = await dbQuery.run(
      `INSERT INTO buyer_purchases 
       (buyer_id, buyer_name, factory_id, factory_name, product_id, tea_type, quality, quantity_kg, packaging_type, packaging_cost, subtotal, delivery_fee, total_amount, delivery_address, payment_status, order_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', 'order_placed')`,
      [
        buyer_id,
        buyer_name,
        product.factory_id,
        product.factory_name,
        product.id,
        product.tea_type,
        product.quality,
        qty,
        pType,
        packaging_cost,
        subtotal,
        delivery_fee,
        total_amount,
        delivery_address
      ]
    );

    const createdOrder = await dbQuery.get('SELECT * FROM buyer_purchases WHERE id = ?', [result.id]);
    res.status(201).json({
      message: 'Tea purchase order placed successfully! Factory will package and dispatch.',
      order: createdOrder
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to place tea purchase order', error: error.message });
  }
});

// Get buyer's orders
router.get('/my-orders', verifyToken, async (req, res) => {
  try {
    const orders = await dbQuery.all(
      'SELECT * FROM buyer_purchases WHERE buyer_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch buyer orders', error: error.message });
  }
});

// Get all buyer purchases for admin/factory overview
router.get('/all', async (req, res) => {
  try {
    const orders = await dbQuery.all('SELECT * FROM buyer_purchases ORDER BY created_at DESC');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch overall buyer purchases', error: error.message });
  }
});

module.exports = router;
