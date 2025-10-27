const express = require('express');
const router = express.Router();
const pool = require('../models/db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// Place a new order (customer)
router.post('/', authenticateToken, authorizeRoles('customer'), async (req, res) => {
  const { restaurant_id, items } = req.body; // items: [{menu_item_id, quantity}]
  try {
    const order = await pool.query(
      'INSERT INTO orders (user_id, restaurant_id) VALUES ($1,$2) RETURNING *',
      [req.user.id, restaurant_id]
    );

    for (const item of items) {
      await pool.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity) VALUES ($1,$2,$3)',
        [order.rows[0].id, item.menu_item_id, item.quantity]
      );
    }

    res.json({ order_id: order.rows[0].id, status: order.rows[0].status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all orders (admin sees all, customer sees own)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let result;
    if (req.user.role === 'admin') {
      result = await pool.query('SELECT * FROM orders');
    } else {
      result = await pool.query('SELECT * FROM orders WHERE user_id=$1', [req.user.id]);
    }
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update order status (admin)
router.patch('/:id/status', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { status } = req.body; // pending, preparing, delivered
  try {
    const result = await pool.query(
      'UPDATE orders SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel order (customer if pending)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id=$1', [req.params.id]);
    if (!order.rows.length) return res.status(404).json({ error: 'Order not found' });

    if (req.user.role === 'customer' && order.rows[0].status !== 'pending') {
      return res.status(403).json({ error: 'Cannot cancel delivered order' });
    }

    await pool.query('DELETE FROM orders WHERE id=$1', [req.params.id]);
    res.json({ message: 'Order canceled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
