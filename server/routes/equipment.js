const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Equipment = require('../models/Equipment');

// --- 1. CONFIG IMAGE UPLOAD (Multer) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Force lowercase extension to avoid .JPG vs .jpg issues
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, file.fieldname + '-' + Date.now() + ext);
  }
});

// Filter to accept only images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = allowedTypes.test(file.mimetype);

  if (mime && allowedTypes.test(ext)) {
    return cb(null, true);
  } else {
    cb(new Error('Only images (jpeg, jpg, png, webp) are allowed!'));
  }
};

// INCREASE LIMIT: Allow up to 10MB files (Phone cameras take big photos)
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter
});

// --- 2. POST ROUTE (With Image Upload) ---
router.post('/', upload.single('image'), async (req, res) => {
  // If file matches 'image' field, it is processed. If not, req.file is undefined.
  
  const { name, type, hourlyRate, ownerPhone, description, address, latitude, longitude } = req.body;
  const image = req.file ? req.file.filename : ''; 

  try {
    const newEquipment = new Equipment({
      name,
      type,
      hourlyRate,
      ownerPhone,
      description,
      address,
      image,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      }
    });

    const equipment = await newEquipment.save();
    res.json(equipment);
  } catch (err) {
    console.error("Upload Error:", err.message);
    res.status(500).send('Server Error: ' + err.message);
  }
});

// --- 3. GET ROUTE (With Filters) ---
router.get('/', async (req, res) => {
  try {
    const { type, maxRate, search } = req.query;
    let query = {};

    if (type && type !== 'All') {
      query.type = type;
    }

    if (maxRate) {
      query.hourlyRate = { $lte: parseInt(maxRate) };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Sort by newest first
    const equipment = await Equipment.find(query).sort({ createdAt: -1 });
    res.json(equipment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// --- 4. DELETE ROUTE ---
router.delete('/:id', async (req, res) => {
  try {
    await Equipment.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Equipment removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;