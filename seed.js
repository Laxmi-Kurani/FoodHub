const mongoose = require('mongoose');
const Menu = require('./models/Menu');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/foodrestaurant')
.then(() => console.log('MongoDB connected for seeding'))
.catch(err => console.log(err));

// Sample menu data
const menuData = [
  {
    name: 'Spicy Noodles',
    description: 'Hot & delicious noodles with fresh veggies.',
    price: 8.99,
    image: 'noodles.jpg',
    category: 'special'
  },
  {
    name: 'Veggie Salad',
    description: 'Fresh salad with organic ingredients.',
    price: 6.50,
    image: 'salada2.jpg',
    category: 'special'
  },
  {
    name: 'Cheese Pizza',
    description: 'Authentic Italian pizza with extra cheese.',
    price: 12.99,
    image: 'pizza1.jpg',
    category: 'special'
  },
  {
    name: 'Burger Combo',
    description: 'Juicy beef burger with fries & drink',
    price: 8.99,
    image: 'burger.jpg',
    category: 'main'
  },
  {
    name: 'Margherita Pizza',
    description: 'Classic cheese pizza with fresh basil',
    price: 12.50,
    image: 'margeritha.jpg',
    category: 'main'
  },
  {
    name: 'Pasta Alfredo',
    description: 'Creamy white sauce pasta',
    price: 10.00,
    image: 'pasta.jpg',
    category: 'main'
  }
];

// Seed function
async function seedDatabase() {
  try {
    // Clear existing data
    await Menu.deleteMany({});

    // Insert new data
    const insertedItems = await Menu.insertMany(menuData);

    console.log(`Successfully seeded ${insertedItems.length} menu items`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();