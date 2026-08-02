const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken } = require('../middleware/auth');
// Create Review
router.post('/', verifyToken, async (req, res) => {
    try {
      const { order_id, reviewee_id, rating, comment, role_type } = req.body;
    if (!order_id || !reviewee_id || !rating) {
      return res.status(400).json({ message: 'Order ID, user, and rating are required.' });
    }
    const result = await dbQuery.run(   
      `INSERT INTO reviews (order_id, reviewer_id, reviewee_id, rating, comment, role_type)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [order_id, req.user.id, reviewee_id, Number(rating), comment || '', role_type || 'buyer_to_farmer']
    );
    return res.status(201).json({ message: 'Review submitted successfully!', id: result.id });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit review.' });
  }
});
// Get Reviews for a User
router.get('/user/:userId', async (req, res) => {
  try {
    const reviews = await dbQuery.all(
      `SELECT r.*, u.name as reviewer_name 
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.reviewee_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.userId]
    );

    const avg = await dbQuery.get(
      'SELECT AVG(rating) as average_rating, COUNT(id) as total_reviews FROM reviews WHERE reviewee_id = ?',
      [req.params.userId]
    );

    return res.json({
      reviews,
      average_rating: avg ? Number(avg.average_rating || 0).toFixed(1) : '5.0',
      total_reviews: avg ? avg.total_reviews : 0
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch reviews.' });
  }
});
module.exports = router;