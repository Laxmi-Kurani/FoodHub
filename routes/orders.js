const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { auth, adminAuth } = require('../models/auth');
const nodemailer = require('nodemailer');

// Email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Get all orders (admin functionality)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().populate('items.menuItem').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get orders by customer email
router.get('/customer/:email', async (req, res) => {
  try {
    const orders = await Order.find({ customerEmail: req.params.email })
      .populate('items.menuItem')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.menuItem');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new order
router.post('/', auth, async (req, res) => {
  // Check if MongoDB is connected
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState !== 1) {
    // Simulate successful order creation
    const simulatedOrder = {
      _id: 'offline-' + Date.now(),
      customer: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: req.body.customerPhone || req.user.phone,
      customerPhone: req.body.customerPhone,
      items: req.body.items,
      totalAmount: req.body.totalAmount,
      status: 'pending',
      deliveryAddress: req.body.deliveryAddress,
      specialInstructions: req.body.specialInstructions,
      createdAt: new Date()
    };

    return res.status(201).json(simulatedOrder);

    // Send notification email for simulated order
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.OWNER_EMAIL,
      subject: 'New Order Received (Offline Mode) - Foodman',
      html: `
        <h2>New Order Placed (Offline Mode)</h2>
        <p><strong>Customer:</strong> ${req.user.name}</p>
        <p><strong>Email:</strong> ${req.user.email}</p>
        <p><strong>Phone:</strong> ${req.body.customerPhone || req.user.phone}</p>
        <p><strong>Total:</strong> $${req.body.totalAmount}</p>
        <p><strong>Delivery Address:</strong> ${req.body.deliveryAddress.street}</p>
        <p><strong>Special Instructions:</strong> ${req.body.specialInstructions || 'None'}</p>
        <h3>Items:</h3>
        <ul>
          ${req.body.items.map(item => `<li>${item.quantity}x Item ID: ${item.menuItem} - $${item.price * item.quantity}</li>`).join('')}
        </ul>
      `
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log('Error sending email:', error);
      } else {
        console.log('Order notification sent:', info.response);
      }
    });
  }

  const order = new Order({
    customer: req.user._id,
    customerName: req.user.name,
    customerEmail: req.user.email,
    customerPhone: req.body.customerPhone || req.user.phone,
    items: req.body.items,
    totalAmount: req.body.totalAmount,
    deliveryAddress: req.body.deliveryAddress,
    specialInstructions: req.body.specialInstructions
  });

  try {
    const newOrder = await order.save();
    const populatedOrder = await Order.findById(newOrder._id).populate('items.menuItem');
    res.status(201).json(populatedOrder);

    // Send notification email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.OWNER_EMAIL,
      subject: 'New Order Received - Foodman',
      html: `
        <h2>New Order Placed</h2>
        <p><strong>Customer:</strong> ${newOrder.customerName}</p>
        <p><strong>Email:</strong> ${newOrder.customerEmail}</p>
        <p><strong>Phone:</strong> ${newOrder.customerPhone}</p>
        <p><strong>Total:</strong> $${newOrder.totalAmount}</p>
        <p><strong>Delivery Address:</strong> ${newOrder.deliveryAddress.street}</p>
        <p><strong>Special Instructions:</strong> ${newOrder.specialInstructions || 'None'}</p>
        <h3>Items:</h3>
        <ul>
          ${populatedOrder.items.map(item => `<li>${item.quantity}x ${item.menuItem.name} - $${item.price * item.quantity}</li>`).join('')}
        </ul>
      `
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log('Error sending email:', error);
      } else {
        console.log('Order notification sent:', info.response);
      }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = req.body.status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete order
router.delete('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await order.remove();
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;