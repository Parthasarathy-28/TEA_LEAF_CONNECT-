const express = require('express');
const router = express.Router();
const { dbQuery } = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// Get Fertilizer Reminders for Farmer
router.get('/fertilizer', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    const reminders = await dbQuery.all(
      'SELECT * FROM fertilizer_reminders WHERE farmer_id = ? ORDER BY due_date ASC',
      [req.user.id]
    );
    return res.json(reminders);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch fertilizer reminders.' });
  }
});

// Add Fertilizer Reminder
router.post('/fertilizer', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    const { title, fertilizer_type, estate_section, due_date, recommended_dose } = req.body;

    const result = await dbQuery.run(
      `INSERT INTO fertilizer_reminders 
       (farmer_id, title, fertilizer_type, estate_section, due_date, recommended_dose, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [req.user.id, title, fertilizer_type, estate_section, due_date, recommended_dose || '50 kg/acre']
    );

    return res.status(201).json({ message: 'Fertilizer reminder saved!', id: result.id });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to save reminder.' });
  }
});

// Update Fertilizer Reminder Status (Mark done / pending)
router.patch('/fertilizer/:id', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    const { status } = req.body;
    await dbQuery.run('UPDATE fertilizer_reminders SET status = ? WHERE id = ? AND farmer_id = ?', [
      status,
      req.params.id,
      req.user.id
    ]);
    return res.json({ message: 'Reminder updated.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update reminder.' });
  }
});

// Delete Fertilizer Reminder
router.delete('/fertilizer/:id', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    await dbQuery.run('DELETE FROM fertilizer_reminders WHERE id = ? AND farmer_id = ?', [req.params.id, req.user.id]);
    return res.json({ message: 'Reminder deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete reminder.' });
  }
});

// Harvest Calendar Schedules
router.get('/harvest', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    const schedules = await dbQuery.all(
      'SELECT * FROM harvest_schedules WHERE farmer_id = ? ORDER BY target_date ASC',
      [req.user.id]
    );
    return res.json(schedules);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch harvest schedules.' });
  }
});

// Add Harvest Schedule
router.post('/harvest', verifyToken, requireRole('farmer'), async (req, res) => {
  try {
    const { estate_section, tea_type, target_date, estimated_yield_kg } = req.body;

    const result = await dbQuery.run(
      `INSERT INTO harvest_schedules 
       (farmer_id, estate_section, tea_type, target_date, estimated_yield_kg, status) 
       VALUES (?, ?, ?, ?, ?, 'upcoming')`,
      [req.user.id, estate_section, tea_type, target_date, Number(estimated_yield_kg)]
    );

    return res.status(201).json({ message: 'Harvest scheduled!', id: result.id });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create harvest schedule.' });
  }
});

module.exports = router;
