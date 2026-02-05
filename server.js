const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: ["'self'", "http://localhost:9000", "http://localhost:5000", "http://localhost:3000"],
      scriptSrc: ["'self'", "https://kit.fontawesome.com", "'unsafe-inline'"],
      styleSrc: ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com", "'unsafe-inline'"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://ka-f.fontawesome.com", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use(express.static('../frontend')); // Serve frontend files
app.use('/images', express.static('../images')); // Serve images

// MongoDB Connection
let dbConnected = false;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/foodrestaurant')
.then(() => {
  console.log('MongoDB connected');
  dbConnected = true;
})
.catch(err => {
  console.log('MongoDB connection failed, running in offline mode:', err.message);
  console.log('Some features may not work without MongoDB. Please set up MongoDB Atlas or local MongoDB.');
  dbConnected = false;
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/contact', require('./routes/contact'));

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`🚀 Server is live at: http://localhost:${PORT}`);
  console.log(`📱 Access your app: http://localhost:${PORT}`);
  
  // Auto-open browser (Windows)
  const { exec } = require('child_process');
  exec(`start http://localhost:${PORT}`, (error) => {
    if (error) {
      console.log('Could not auto-open browser. Please manually visit the URL above.');
    } else {
      console.log('🌐 Opening browser automatically...');
    }
  });
});