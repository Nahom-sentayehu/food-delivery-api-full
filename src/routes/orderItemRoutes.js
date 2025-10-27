const express = require('express');
const router = express.Router({ mergeParams: true });
const pool = require('../models/db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// View all items in an order
router.get('/:orderId/items', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM order_items WHERE order_id=$1', [req.params.orderId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update quantity of an item (customer, only if pending)
router.patch('/:orderId/items/:itemId', authenticateToken, authorizeRoles('customer'), async (req, res) => {
  const { quantity } = req.body;
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id=$1', [req.params.orderId]);
    if (!order.rows.length) return res.status(404).json({ error: 'Order not found' });
    if (order.rows[0].status !== 'pending') return res.status(403).json({ error: 'Cannot edit non-pending order' });

    const result = await pool.query(
      'UPDATE order_items SET quantity=$1 WHERE id=$2 RETURNING *',
      [quantity, req.params.itemId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove an item from the order (customer, only if pending)
router.delete('/:orderId/items/:itemId', authenticateToken, authorizeRoles('customer'), async (req, res) => {
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id=$1', [req.params.orderId]);
    if (!order.rows.length) return res.status(404).json({ error: 'Order not found' });
    if (order.rows[0].status !== 'pending') return res.status(403).json({ error: 'Cannot delete item from non-pending order' });

    await pool.query('DELETE FROM order_items WHERE id=$1', [req.params.itemId]);
    res.json({ message: 'Item removed from order' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
