const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// Get Market Prices (District wise or trend history)
router.get('/', async (req, res) => {
  try {
    const { district } = req.query;

    let sql = 'SELECT * FROM market_prices';
    const params = [];

    if (district && district !== 'all') {
      sql += ' WHERE LOWER(district) = LOWER(?)';
      params.push(district);
    }

    sql += ' ORDER BY date DESC, id DESC LIMIT 50';

    const prices = await dbQuery.all(sql, params);
    return res.json(prices);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch market prices.' });
  }
});

// Admin Update Daily Market Prices
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const { district, date, ctc_avg_price, orthodox_avg_price, green_avg_price, top_grade_price, trend } = req.body;

    if (!district || !ctc_avg_price || !orthodox_avg_price) {
      return res.status(400).json({ message: 'District and price fields are required.' });
    }

    const todayDate = date || new Date().toISOString().split('T')[0];

    const result = await dbQuery.run(
      `INSERT INTO market_prices 
       (district, date, ctc_avg_price, orthodox_avg_price, green_avg_price, top_grade_price, trend) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        district,
        todayDate,
        Number(ctc_avg_price),
        Number(orthodox_avg_price),
        Number(green_avg_price || ctc_avg_price * 1.3),
        Number(top_grade_price || orthodox_avg_price * 1.5),
        trend || 'up'
      ]
    );

    return res.status(201).json({ message: 'Market price updated successfully!', id: result.id });
  } catch (error) {
    console.error('Market price update error:', error);
    return res.status(500).json({ message: 'Failed to update market price.' });
  }
});

module.exports = router;
