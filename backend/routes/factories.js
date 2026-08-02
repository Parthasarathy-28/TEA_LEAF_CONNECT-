const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// Get all factories with optional town filter
router.get('/', async (req, res) => {
  try {
    const { town } = req.query;
    let sql = 'SELECT * FROM factories WHERE verified = 1';
    const params = [];

    if (town && town !== 'all') {
      sql += ' AND town = ?';
      params.push(town);
    }

    sql += ' ORDER BY name ASC';
    const factories = await dbQuery.all(sql, params);
    res.json(factories);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch factories list', error: error.message });
  }
});

// Get factory details by ID (shows owner details, contact info, address, delivery fee rate)
router.get('/:id', async (req, res) => {
  try {
    const factory = await dbQuery.get('SELECT * FROM factories WHERE id = ?', [req.params.id]);
    if (!factory) {
      return res.status(404).json({ message: 'Factory not found' });
    }
    res.json(factory);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch factory details', error: error.message });
  }
});

// Admin endpoint: Create new factory
router.post('/', verifyToken, async (req, res) => {

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { name, owner_name, town, address, phone, email, delivery_fee_per_kg } = req.body;
    if (!name || !owner_name || !town || !address || !phone) {
      return res.status(400).json({ message: 'All factory fields (name, owner, town, address, phone) are required.' });
    }

    const result = await dbQuery.run(
      `INSERT INTO factories (name, owner_name, town, address, phone, email, delivery_fee_per_kg)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, owner_name, town, address, phone, email || '', delivery_fee_per_kg || 5.0]
    );

    const newFactory = await dbQuery.get('SELECT * FROM factories WHERE id = ?', [result.id]);
    res.status(201).json({ message: 'Factory created successfully', factory: newFactory });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create factory', error: error.message });
  }
});

module.exports = router;
