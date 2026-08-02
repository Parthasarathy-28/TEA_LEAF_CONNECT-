const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// Get current dynamic market leaf rate & default delivery fee
router.get('/market-rate', async (req, res) => {
  try {
    const rateSetting = await dbQuery.get("SELECT setting_value FROM app_settings WHERE setting_key = 'daily_leaf_price'");
    const feeSetting = await dbQuery.get("SELECT setting_value FROM app_settings WHERE setting_key = 'default_delivery_fee_per_kg'");

    res.json({
      daily_leaf_price: parseFloat(rateSetting ? rateSetting.setting_value : '159'),
      default_delivery_fee_per_kg: parseFloat(feeSetting ? feeSetting.setting_value : '5')
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch market rate', error: error.message });
  }
});

// Admin endpoint: Update daily tea leaf market rate (₹/kg)
router.post('/market-rate', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { daily_leaf_price, default_delivery_fee_per_kg } = req.body;
    if (daily_leaf_price !== undefined) {
      await dbQuery.run(
        `INSERT OR REPLACE INTO app_settings (setting_key, setting_value) VALUES ('daily_leaf_price', ?)`,
        [daily_leaf_price.toString()]
      );
    }

    if (default_delivery_fee_per_kg !== undefined) {
      await dbQuery.run(
        `INSERT OR REPLACE INTO app_settings (setting_key, setting_value) VALUES ('default_delivery_fee_per_kg', ?)`,
        [default_delivery_fee_per_kg.toString()]
      );
    }

    res.json({ message: 'Market rate settings updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update market rate', error: error.message });
  }
});

// Farmer submits raw tea leaf sale request
router.post('/', verifyToken, async (req, res) => {
  try {
    const { factory_id, pickup_address, quantity_kg } = req.body;
    if (!factory_id || !pickup_address || !quantity_kg) {
      return res.status(400).json({ message: 'Factory, pickup address, and quantity in kg are required.' });
    }

    // Fetch factory details
    const factory = await dbQuery.get('SELECT * FROM factories WHERE id = ?', [factory_id]);
    if (!factory) {
      return res.status(404).json({ message: 'Selected factory not found' });
    }

    // Fetch live market leaf rate
    const rateSetting = await dbQuery.get("SELECT setting_value FROM app_settings WHERE setting_key = 'daily_leaf_price'");
    const market_price_per_kg = parseFloat(rateSetting ? rateSetting.setting_value : '159');
    const delivery_fee_per_kg = factory.delivery_fee_per_kg || 5.0;

    const qty = parseFloat(quantity_kg);
    const delivery_fee_total = qty * delivery_fee_per_kg;
    const raw_tea_total = qty * market_price_per_kg;

    const farmer_id = req.user.id;
    const farmer_name = req.user.name;

    const result = await dbQuery.run(
      `INSERT INTO leaf_sales 
       (farmer_id, farmer_name, factory_id, factory_name, town, pickup_address, quantity_kg, market_price_per_kg, delivery_fee_per_kg, delivery_fee_total, delivery_fee_paid, raw_tea_total, factory_paid, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, 'waiting_approval')`,
      [farmer_id, farmer_name, factory.id, factory.name, factory.town, pickup_address, qty, market_price_per_kg, delivery_fee_per_kg, delivery_fee_total, raw_tea_total]
    );

    const createdSale = await dbQuery.get('SELECT * FROM leaf_sales WHERE id = ?', [result.id]);
    res.status(201).json({
      message: 'Raw tea leaf sale request submitted. Delivery fee paid! Waiting for factory approval.',
      leaf_sale: createdSale
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit raw tea leaf sale request', error: error.message });
  }
});

// Farmer: Pay delivery fee (Stage 1)
router.patch('/:id/pay-delivery', verifyToken, async (req, res) => {
  try {
    const sale = await dbQuery.get('SELECT * FROM leaf_sales WHERE id = ?', [req.params.id]);
    if (!sale) return res.status(404).json({ message: 'Sale request not found' });

    await dbQuery.run(
      `UPDATE leaf_sales SET delivery_fee_paid = 1, status = 'waiting_approval', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [req.params.id]
    );

    const updatedSale = await dbQuery.get('SELECT * FROM leaf_sales WHERE id = ?', [req.params.id]);
    res.json({ message: 'Delivery fee paid successfully. Waiting for factory approval.', leaf_sale: updatedSale });
  } catch (error) {
    res.status(500).json({ message: 'Failed to pay delivery fee', error: error.message });
  }
});

// Factory / Admin: Approve raw tea leaf sale request and issue payment to farmer (Stage 2)
router.patch('/:id/approve', verifyToken, async (req, res) => {
  try {
    const sale = await dbQuery.get('SELECT * FROM leaf_sales WHERE id = ?', [req.params.id]);
    if (!sale) return res.status(404).json({ message: 'Sale request not found' });

    await dbQuery.run(
      `UPDATE leaf_sales SET status = 'completed', factory_paid = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [req.params.id]
    );

    const updatedSale = await dbQuery.get('SELECT * FROM leaf_sales WHERE id = ?', [req.params.id]);
    res.json({
      message: `Sale request approved! Factory payment of ₹${sale.raw_tea_total.toLocaleString()} released to farmer ${sale.farmer_name}.`,
      leaf_sale: updatedSale
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to approve sale request', error: error.message });
  }
});

// Factory / Admin: Reject sale request
router.patch('/:id/reject', verifyToken, async (req, res) => {
  try {
    const sale = await dbQuery.get('SELECT * FROM leaf_sales WHERE id = ?', [req.params.id]);
    if (!sale) return res.status(404).json({ message: 'Sale request not found' });

    await dbQuery.run(
      `UPDATE leaf_sales SET status = 'rejected', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [req.params.id]
    );

    const updatedSale = await dbQuery.get('SELECT * FROM leaf_sales WHERE id = ?', [req.params.id]);
    res.json({ message: 'Sale request rejected by factory', leaf_sale: updatedSale });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reject sale request', error: error.message });
  }
});

// Get farmer's own leaf sales
router.get('/my-sales', verifyToken, async (req, res) => {
  try {
    const sales = await dbQuery.all(
      'SELECT * FROM leaf_sales WHERE farmer_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch sales history', error: error.message });
  }
});

// Get all leaf sales (for admin / factory portal)
router.get('/all', async (req, res) => {
  try {
    const sales = await dbQuery.all('SELECT * FROM leaf_sales ORDER BY created_at DESC');
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leaf sales list', error: error.message });
  }
});

module.exports = router;
