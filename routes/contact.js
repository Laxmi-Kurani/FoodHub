const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// Get all contact messages (admin functionality)
router.get('/', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new contact message
router.post('/', async (req, res) => {
  // Check if MongoDB is connected
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState !== 1) {
    // Simulate successful contact submission
    return res.status(201).json({
      message: 'Thank you for contacting us! We will get back to you soon. (Running in offline mode)',
      contact: {
        name: req.body.name,
        email: req.body.email,
        message: req.body.message,
        _id: 'offline-' + Date.now()
      }
    });
  }

  const contact = new Contact({
    name: req.body.name,
    email: req.body.email,
    message: req.body.message
  });

  try {
    const newContact = await contact.save();
    res.status(201).json({
      message: 'Thank you for contacting us! We will get back to you soon.',
      contact: newContact
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Mark contact as responded
router.patch('/:id/responded', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact message not found' });
    }

    contact.responded = true;
    const updatedContact = await contact.save();
    res.json(updatedContact);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete contact message
router.delete('/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact message not found' });
    }

    await contact.remove();
    res.json({ message: 'Contact message deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;