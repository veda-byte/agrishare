const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // Import path module
require('dotenv').config();

// Import Routes
const equipmentRoutes = require('./routes/equipment');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// --- CRITICAL IMAGE FIX ---
// This serves the 'uploads' folder as a public static folder
// The path.join ensures it works on Windows/Mac/Linux
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Debug Middleware: Log every request to see if images are being requested
app.use((req, res, next) => {
  console.log(`Incoming Request: ${req.method} ${req.url}`);
  next();
});

// Use Routes
app.use('/api/equipment', equipmentRoutes);

// Test Route
app.get('/', (req, res) => {
  res.send('AgriShare Backend is Running!');
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch((err) => console.log('❌ MongoDB Connection Error:', err));

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});