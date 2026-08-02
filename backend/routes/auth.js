const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbQuery } = require('../config/db');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');

// Register User (Farmer, Buyer, Admin)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, profile_data } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required.' });
    }

    const existingUser = await dbQuery.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await dbQuery.run(
      'INSERT INTO users (name, email, password, role, phone, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email.toLowerCase(), hashedPassword, role, phone || '', 'verified']
    );

    const userId = result.id;

    // Create role profile if applicable
    if (role === 'farmer') {
      const estate = profile_data || {};
      await dbQuery.run(
        `INSERT INTO farmer_profiles 
         (user_id, estate_name, village, district, state, gps_lat, gps_lng, tea_types, total_acres, contact_person) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          estate.estate_name || `${name}'s Tea Estate`,
          estate.village || 'Tea Gardens',
          estate.district || 'Dibrugarh',
          estate.state || 'Assam',
          estate.gps_lat || 27.4728,
          estate.gps_lng || 94.9120,
          estate.tea_types || 'CTC, Orthodox, Green',
          estate.total_acres || 25,
          name
        ]
      );
    } else if (role === 'buyer') {
      const factory = profile_data || {};
      await dbQuery.run(
        `INSERT INTO buyer_profiles 
         (user_id, factory_name, gst_number, contact_person, buying_capacity_kg) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          userId,
          factory.factory_name || `${name} Tea Processing Co.`,
          factory.gst_number || '18AAACT1234F1Z9',
          name,
          factory.buying_capacity_kg || 10000
        ]
      );
    }

    const token = jwt.sign(
      { id: userId, email: email.toLowerCase(), role, name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'User registered successfully!',
      token,
      user: { id: userId, name, email, role, phone, status: 'verified' }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ message: 'Failed to register user.' });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await dbQuery.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended by Admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    let profile = null;
    if (user.role === 'farmer') {
      profile = await dbQuery.get('SELECT * FROM farmer_profiles WHERE user_id = ?', [user.id]);
    } else if (user.role === 'buyer') {
      profile = await dbQuery.get('SELECT * FROM buyer_profiles WHERE user_id = ?', [user.id]);
    }

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        status: user.status,
        profile
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

// Get Current User Profile
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await dbQuery.get('SELECT id, name, email, role, phone, status, profile_image, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let profile = null;
    if (user.role === 'farmer') {
      profile = await dbQuery.get('SELECT * FROM farmer_profiles WHERE user_id = ?', [user.id]);
    } else if (user.role === 'buyer') {
      profile = await dbQuery.get('SELECT * FROM buyer_profiles WHERE user_id = ?', [user.id]);
    }

    return res.json({ user: { ...user, profile } });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user data.' });
  }
});

// Update Profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { name, phone, profile } = req.body;
    await dbQuery.run('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone, req.user.id]);

    if (req.user.role === 'farmer' && profile) {
      await dbQuery.run(
        `UPDATE farmer_profiles SET 
          estate_name = ?, village = ?, district = ?, state = ?, gps_lat = ?, gps_lng = ?, tea_types = ?, total_acres = ?, contact_person = ?
         WHERE user_id = ?`,
        [
          profile.estate_name,
          profile.village,
          profile.district,
          profile.state,
          profile.gps_lat,
          profile.gps_lng,
          profile.tea_types,
          profile.total_acres,
          profile.contact_person,
          req.user.id
        ]
      );
    } else if (req.user.role === 'buyer' && profile) {
      await dbQuery.run(
        `UPDATE buyer_profiles SET 
          factory_name = ?, gst_number = ?, contact_person = ?, buying_capacity_kg = ?
         WHERE user_id = ?`,
        [profile.factory_name, profile.gst_number, profile.contact_person, profile.buying_capacity_kg, req.user.id]
      );
    }

    return res.json({ message: 'Profile updated successfully!' });
  } catch (error) {
    console.error('Update Profile Error:', error);
    return res.status(500).json({ message: 'Failed to update profile.' });
  }
});

module.exports = router;
