const express = require('express');
const router = express.Router();
const Menu = require('../models/Menu');

// Fallback menu data for when MongoDB is not connected
const fallbackMenuData = [
  {
    _id: 'fallback1',
    name: 'Spicy Noodles',
    description: 'Hot & delicious noodles with fresh veggies.',
    price: 8.99,
    image: 'noodles.jpg',
    category: 'special',
    available: true
  },
  {
    _id: 'fallback2',
    name: 'Veggie Salad',
    description: 'Fresh salad with organic ingredients.',
    price: 6.50,
    image: 'salada2.jpg',
    category: 'special',
    available: true
  },
  {
    _id: 'fallback3',
    name: 'Cheese Pizza',
    description: 'Authentic Italian pizza with extra cheese.',
    price: 12.99,
    image: 'pizza1.jpg',
    category: 'special',
    available: true
  },
  {
    _id: 'fallback4',
    name: 'Burger Combo',
    description: 'Juicy beef burger with fries & drink',
    price: 8.99,
    image: 'burger.jpg',
    category: 'main',
    available: true
  },
  {
    _id: 'fallback5',
    name: 'Margherita Pizza',
    description: 'Classic cheese pizza with fresh basil',
    price: 12.50,
    image: 'margeritha.jpg',
    category: 'main',
    available: true
  },
  {
    _id: 'fallback6',
    name: 'Pasta Alfredo',
    description: 'Creamy white sauce pasta',
    price: 10.00,
    image: 'pasta.jpg',
    category: 'main',
    available: true
  }
];

// Get all menu items
router.get('/', async (req, res) => {
  try {
    // Check if MongoDB is connected
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      // Return fallback data
      return res.json(fallbackMenuData.filter(item => item.available));
    }

    const menuItems = await Menu.find({ available: true });
    res.json(menuItems);
  } catch (err) {
    // Fallback to static data if database query fails
    console.log('Database query failed, using fallback data');
    res.json(fallbackMenuData.filter(item => item.available));
  }
});

// Get menu items by category
router.get('/category/:category', async (req, res) => {
  try {
    const menuItems = await Menu.find({
      category: req.params.category,
      available: true
    });
    res.json(menuItems);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single menu item
router.get('/:id', async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    res.json(menuItem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new menu item (admin functionality)
router.post('/', async (req, res) => {
  const menuItem = new Menu({
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
    image: req.body.image,
    category: req.body.category
  });

  try {
    const newMenuItem = await menuItem.save();
    res.status(201).json(newMenuItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update menu item
router.patch('/:id', async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    if (req.body.name) menuItem.name = req.body.name;
    if (req.body.description) menuItem.description = req.body.description;
    if (req.body.price) menuItem.price = req.body.price;
    if (req.body.image) menuItem.image = req.body.image;
    if (req.body.category) menuItem.category = req.body.category;
    if (req.body.available !== undefined) menuItem.available = req.body.available;

    const updatedMenuItem = await menuItem.save();
    res.json(updatedMenuItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete menu item
router.delete('/:id', async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    await menuItem.remove();
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;