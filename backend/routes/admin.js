const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// All Admin routes require 'admin' role
router.use(verifyToken, requireRole('admin'));

// Overview Dashboard Stats
router.get('/overview', async (req, res) => {
  try {
    const userStats = await dbQuery.get(`
      SELECT 
        COUNT(id) as total_users,
        SUM(CASE WHEN role = 'farmer' THEN 1 ELSE 0 END) as total_farmers,
        SUM(CASE WHEN role = 'buyer' THEN 1 ELSE 0 END) as total_buyers,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_verifications
      FROM users
    `);

    const lotStats = await dbQuery.get(`
      SELECT 
        COUNT(id) as total_listings,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as active_listings,
        SUM(quantity_kg) as total_quantity_kg
      FROM tea_lots
    `);

    const orderStats = await dbQuery.get(`
      SELECT 
        COUNT(id) as total_orders,
        SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) as total_gmv,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders
      FROM orders
    `);

    const complaintStats = await dbQuery.get(`
      SELECT COUNT(id) as total_complaints,
             SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_complaints
      FROM complaints
    `);

    return res.json({
      users: userStats,
      listings: lotStats,
      orders: orderStats,
      complaints: complaintStats
    });
  } catch (error) {
    console.error('Admin Overview Error:', error);
    return res.status(500).json({ message: 'Failed to fetch admin overview.' });
  }
});

// Manage Users (List all users with profile data)
router.get('/users', async (req, res) => {
  try {
    const users = await dbQuery.all(`
      SELECT u.id, u.name, u.email, u.role, u.phone, u.status, u.created_at,
             fp.estate_name, fp.district as farmer_district,
             bp.factory_name, bp.gst_number
      FROM users u
      LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
      LEFT JOIN buyer_profiles bp ON u.id = bp.user_id
      ORDER BY u.created_at DESC
    `);
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

// Update User Status (Approve, Suspend, Verify)
router.patch('/users/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    await dbQuery.run('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.json({ message: `User status updated to ${status}.` });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update user status.' });
  }
});

// Delete User
router.delete('/users/:id', async (req, res) => {
  try {
    await dbQuery.run('DELETE FROM users WHERE id = ?', [req.params.id]);
    return res.json({ message: 'User deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete user.' });
  }
});

// Complaints Management
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await dbQuery.all('SELECT * FROM complaints ORDER BY created_at DESC');
    return res.json(complaints);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch complaints.' });
  }
});

router.patch('/complaints/:id', async (req, res) => {
  try {
    const { status } = req.body;
    await dbQuery.run('UPDATE complaints SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.json({ message: `Complaint marked as ${status}.` });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update complaint.' });
  }
});

// Submit a public/user complaint
router.post('/complaints', async (req, res) => {
  try {
    const { subject, description, priority } = req.body;
    const result = await dbQuery.run(
      'INSERT INTO complaints (user_id, user_name, subject, description, priority, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, req.user.name, subject, description, priority || 'medium', 'open']
    );
    return res.status(201).json({ message: 'Complaint registered successfully.', id: result.id });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to record complaint.' });
  }
});

// Broadcast Notifications & Government Schemes / News
router.get('/broadcasts', async (req, res) => {
  try {
    const broadcasts = await dbQuery.all('SELECT * FROM broadcasts ORDER BY created_at DESC');
    return res.json(broadcasts);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch broadcasts.' });
  }
});

router.post('/broadcasts', async (req, res) => {
  try {
    const { title, content, target_role } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const result = await dbQuery.run(
      'INSERT INTO broadcasts (title, content, target_role) VALUES (?, ?, ?)',
      [title, content, target_role || 'all']
    );

    return res.status(201).json({ message: 'Broadcast notification published!', id: result.id });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to publish broadcast.' });
  }
});

router.delete('/broadcasts/:id', async (req, res) => {
  try {
    await dbQuery.run('DELETE FROM broadcasts WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Broadcast removed.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete broadcast.' });
  }
});

module.exports = router;
