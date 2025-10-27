const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 60 });
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// List all restaurants (cached)
router.get('/', async (req, res) => {
  if (cache.has('restaurants')) {
    return res.json(cache.get('restaurants'));
  }
  try {
    const result = await pool.query('SELECT * FROM restaurants');
    cache.set('restaurants', result.rows);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get one restaurant
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM restaurants WHERE id=$1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Restaurant not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: add restaurant
router.post('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { name, location } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO restaurants (name, location) VALUES ($1,$2) RETURNING *',
      [name, location]
    );
    cache.del('restaurants'); // clear cache
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: update restaurant
router.patch('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { name, location } = req.body;
  try {
    const result = await pool.query(
      'UPDATE restaurants SET name=$1, location=$2 WHERE id=$3 RETURNING *',
      [name, location, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: delete restaurant
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM restaurants WHERE id=$1', [req.params.id]);
    cache.del('restaurants'); // clear cache
    res.json({ message: 'Restaurant deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
