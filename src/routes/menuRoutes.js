const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// List all menu items for a restaurant
router.get('/restaurant/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM menu_items WHERE restaurant_id=$1', [req.params.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get specific menu item
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM menu_items WHERE id=$1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Menu item not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Add new menu item to a restaurant
router.post('/restaurant/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { name, price } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO menu_items (restaurant_id, name, price) VALUES ($1,$2,$3) RETURNING *',
      [req.params.id, name, price]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update menu item
router.patch('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { name, price } = req.body;
  try {
    const result = await pool.query(
      'UPDATE menu_items SET name=$1, price=$2 WHERE id=$3 RETURNING *',
      [name, price, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Delete menu item
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM menu_items WHERE id=$1', [req.params.id]);
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
