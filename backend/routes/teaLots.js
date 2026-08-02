const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// Get All Tea Lots (Public / Buyer Marketplace with filters)
router.get('/', async (req, res) => {
  try {
    const { district, grade, tea_type, organic, min_price, max_price, status = 'available', search } = req.query;

    let sql = `
      SELECT t.*, u.name as farmer_name, u.phone as farmer_phone, f.village, f.gps_lat, f.gps_lng, f.state
      FROM tea_lots t
      JOIN users u ON t.farmer_id = u.id
      LEFT JOIN farmer_profiles f ON f.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      sql += ` AND t.status = ?`;
      params.push(status);
    }

    if (district && district !== 'all') {
      sql += ` AND LOWER(t.district) = LOWER(?)`;
      params.push(district);
    }

    if (grade && grade !== 'all') {
      sql += ` AND LOWER(t.grade) = LOWER(?)`;
      params.push(grade);
    }

    if (tea_type && tea_type !== 'all') {
      sql += ` AND LOWER(t.tea_type) = LOWER(?)`;
      params.push(tea_type);
    }

    if (organic === '1' || organic === 'true') {
      sql += ` AND t.organic = 1`;
    }

    if (min_price) {
      sql += ` AND t.price_per_kg >= ?`;
      params.push(Number(min_price));
    }

    if (max_price) {
      sql += ` AND t.price_per_kg <= ?`;
      params.push(Number(max_price));
    }

    if (search) {
      sql += ` AND (LOWER(t.estate_name) LIKE ? OR LOWER(t.grade) LIKE ? OR LOWER(t.description) LIKE ?)`;
      const term = `%${search.toLowerCase()}%`;
      params.push(term, term, term);
    }

    sql += ` ORDER BY t.created_at DESC`;

    const teaLots = await dbQuery.all(sql, params);
    return res.json(teaLots);
  } catch (error) {
    console.error('Error fetching tea lots:', error);
    return res.status(500).json({ message: 'Failed to fetch tea lots.' });
  }
});

// Get My Tea Lots (Farmer)
router.get('/farmer/my-lots', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    const teaLots = await dbQuery.all(
      'SELECT * FROM tea_lots WHERE farmer_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    return res.json(teaLots);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch farmer lots.' });
  }
});

// Get Single Tea Lot Details
router.get('/:id', async (req, res) => {
  try {
    const lot = await dbQuery.get(
      `SELECT t.*, u.name as farmer_name, u.email as farmer_email, u.phone as farmer_phone, 
              f.estate_name, f.village, f.district, f.state, f.total_acres, f.gps_lat, f.gps_lng
       FROM tea_lots t
       JOIN users u ON t.farmer_id = u.id
       LEFT JOIN farmer_profiles f ON f.user_id = u.id
       WHERE t.id = ?`,
      [req.params.id]
    );

    if (!lot) {
      return res.status(404).json({ message: 'Tea lot not found.' });
    }

    return res.json(lot);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch tea lot details.' });
  }
});

// Create Tea Lot (Farmer)
router.post('/', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    const { tea_type, grade, quantity_kg, price_per_kg, harvest_date, organic, image_url, description } = req.body;

    if (!tea_type || !grade || !quantity_kg || !price_per_kg || !harvest_date) {
      return res.status(400).json({ message: 'Missing required tea lot fields.' });
    }

    const profile = await dbQuery.get('SELECT estate_name, district FROM farmer_profiles WHERE user_id = ?', [req.user.id]);
    const estateName = profile ? profile.estate_name : `${req.user.name}'s Estate`;
    const district = profile ? profile.district : 'Dibrugarh';

    const result = await dbQuery.run(
      `INSERT INTO tea_lots 
       (farmer_id, estate_name, district, tea_type, grade, quantity_kg, price_per_kg, harvest_date, organic, image_url, description, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        estateName,
        district,
        tea_type,
        grade,
        Number(quantity_kg),
        Number(price_per_kg),
        harvest_date,
        organic ? 1 : 0,
        image_url || 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
        description || '',
        'available'
      ]
    );

    const newLot = await dbQuery.get('SELECT * FROM tea_lots WHERE id = ?', [result.id]);
    return res.status(201).json({ message: 'Tea lot published successfully!', tea_lot: newLot });
  } catch (error) {
    console.error('Error creating tea lot:', error);
    return res.status(500).json({ message: 'Failed to create tea lot.' });
  }
});

// Update Tea Lot
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const lot = await dbQuery.get('SELECT * FROM tea_lots WHERE id = ?', [req.params.id]);
    if (!lot) return res.status(404).json({ message: 'Tea lot not found' });

    if (req.user.role !== 'admin' && lot.farmer_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden. You do not own this listing.' });
    }

    const { tea_type, grade, quantity_kg, price_per_kg, harvest_date, organic, status, description, image_url } = req.body;

    await dbQuery.run(
      `UPDATE tea_lots SET
        tea_type = COALESCE(?, tea_type),
        grade = COALESCE(?, grade),
        quantity_kg = COALESCE(?, quantity_kg),
        price_per_kg = COALESCE(?, price_per_kg),
        harvest_date = COALESCE(?, harvest_date),
        organic = COALESCE(?, organic),
        status = COALESCE(?, status),
        description = COALESCE(?, description),
        image_url = COALESCE(?, image_url)
       WHERE id = ?`,
      [tea_type, grade, quantity_kg, price_per_kg, harvest_date, organic, status, description, image_url, req.params.id]
    );

    return res.json({ message: 'Tea lot updated successfully!' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update tea lot.' });
  }
});

// Delete Tea Lot
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const lot = await dbQuery.get('SELECT * FROM tea_lots WHERE id = ?', [req.params.id]);
    if (!lot) return res.status(404).json({ message: 'Tea lot not found' });

    if (req.user.role !== 'admin' && lot.farmer_id !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden. You cannot delete this listing.' });
    }

    await dbQuery.run('DELETE FROM tea_lots WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Tea lot removed successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete tea lot.' });
  }
});

module.exports = router;
