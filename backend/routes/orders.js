import express from 'express';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';
import auth from '../middleware/auth.js';
import adminAuth from '../middleware/adminAuth.js';
import { isAdminRole } from '../middleware/adminAuth.js';

const router = express.Router();

// Attach req.user* when a valid token is present; never rejects.
// Used for guest-checkout flows where auth is optional.
const optionalAuth = (req, res, next) => {
  try {
    const cookieToken = req.cookies?.token;
    const headerToken = req.header('Authorization')?.replace('Bearer ', '');
    const token = cookieToken || headerToken;

    if (token && process.env.JWT_SECRET) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!decoded.purpose || decoded.purpose === 'auth') {
        req.userId = decoded.userId;
        req.userEmail = decoded.email;
        req.userRole = decoded.role;
      }
    }
  } catch {
    // Invalid/expired token — treat as guest
  }
  next();
};

// Fetch an order scoped to the requester: admins see all, owners see their
// own, guests must prove ownership by matching the account email.
const getOrderForRequester = async (req, res) => {
  const { email } = req.query;
  const [rows] = await pool.query(
    `SELECT o.*, u.email as user_email
     FROM orders o
     LEFT JOIN users u ON o.user_id = u.id
     WHERE o.id = ?`,
    [req.params.id]
  );

  if (rows.length === 0) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return null;
  }

  const order = rows[0];
  const isAdmin = isAdminRole(req.userRole);
  const isOwner = req.userId && order.user_id === req.userId;
  const emailMatch = email && order.user_email &&
    String(email).trim().toLowerCase() === String(order.user_email).toLowerCase();

  if (!isAdmin && !isOwner && !emailMatch) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return null;
  }

  return order;
};

// Get all orders (admin only)
router.get('/', adminAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.*, u.email as user_email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// Get order by ID — owner, admin, or guest with matching email
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const order = await getOrderForRequester(req, res);
    if (order) res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});

// Get order status — same access rules as GET /:id
router.get('/:id/status', optionalAuth, async (req, res, next) => {
  try {
    const order = await getOrderForRequester(req, res);
    if (order) {
      res.json({
        success: true,
        data: { order_status: order.order_status, payment_status: order.payment_status }
      });
    }
  } catch (error) {
    next(error);
  }
});

// Calculate shipping cost
router.post('/shipping-calculate', async (req, res, next) => {
  try {
    const { weight } = req.body;
    // Mock shipping calculation - in production, integrate with shipping API
    const shippingCost = weight ? weight * 0.5 : 10;
    res.json({ success: true, data: { shipping_cost: shippingCost, estimated_days: '3-5' } });
  } catch (error) {
    next(error);
  }
});

// Apply discount code
router.post('/discount', async (req, res, next) => {
  try {
    const { code, cartTotal } = req.body;
    // Mock discount logic - in production, check against database
    let discount = 0;
    if (code === 'SAVE10') discount = cartTotal * 0.1;
    if (code === 'SAVE20') discount = cartTotal * 0.2;

    res.json({ success: true, data: { discount, new_total: cartTotal - discount } });
  } catch (error) {
    next(error);
  }
});

// Validate checkout data
router.post('/validate', async (req, res, next) => {
  try {
    const { email, shipping_address, payment_method } = req.body;
    // Mock validation - in production, implement proper validation
    const valid = email && shipping_address && payment_method;
    res.json({ success: true, data: { valid, errors: valid ? [] : ['Missing required fields'] } });
  } catch (error) {
    next(error);
  }
});

// Get order confirmation — same access rules as GET /:id
router.get('/:id/confirmation', optionalAuth, async (req, res, next) => {
  try {
    const order = await getOrderForRequester(req, res);
    if (order) res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
});

// Resend order confirmation
router.post('/:id/resend-confirmation', async (req, res, next) => {
  try {
    // Mock email resend - in production, implement email service
    res.json({ success: true, data: { message: 'Confirmation email sent' } });
  } catch (error) {
    next(error);
  }
});

// Track order
router.get('/track/:trackingNumber', async (req, res, next) => {
  try {
    // Mock tracking - in production, integrate with shipping carrier API
    res.json({ success: true, data: {
      tracking_number: req.params.trackingNumber,
      status: 'In Transit',
      estimated_delivery: '2024-01-15',
      location: 'Distribution Center'
    }});
  } catch (error) {
    next(error);
  }
});

// Get orders by user (own orders only, unless admin)
router.get('/user/:userId', auth, async (req, res, next) => {
  try {
    if (req.params.userId !== String(req.userId) && !isAdminRole(req.userRole)) {
      return res.status(403).json({ success: false, error: 'Not authorized to view these orders' });
    }
    const [rows] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.params.userId]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// Create order — payment/order status is always set server-side.
// user_id comes from the auth token only; guests create guest orders.
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { items, total_amount, shipping_address } = req.body;
    const user_id = req.userId || null;
    const [result] = await pool.query(
      `INSERT INTO orders (user_id, items, total_amount, shipping_address, payment_status, order_status)
       VALUES (?, ?, ?, ?, 'pending', 'pending')`,
      [user_id, JSON.stringify(items), total_amount, JSON.stringify(shipping_address)]
    );
    const [newOrder] = await pool.query(
      `SELECT o.*, u.email as user_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [result.insertId]
    );
    res.status(201).json({ success: true, data: newOrder[0] });
  } catch (error) {
    next(error);
  }
});

// Update order status (admin only)
router.patch('/:id/status', adminAuth, async (req, res, next) => {
  try {
    const { order_status, payment_status } = req.body;
    const updates = [];
    const params = [];
    if (order_status !== undefined) { updates.push('order_status = ?'); params.push(order_status); }
    if (payment_status !== undefined) { updates.push('payment_status = ?'); params.push(payment_status); }
    if (updates.length === 0) {
      return res.status(400).json({ success: false, error: 'No status fields provided' });
    }
    params.push(req.params.id);
    await pool.query(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`, params);
    const [updated] = await pool.query(
      `SELECT o.*, u.email as user_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [req.params.id]
    );
    res.json({ success: true, data: updated[0] });
  } catch (error) {
    next(error);
  }
});

// Delete order (admin only)
router.delete('/:id', adminAuth, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
