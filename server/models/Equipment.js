const mongoose = require('mongoose');

const EquipmentSchema = new mongoose.Schema({
  name: String,
  type: String, // Tractor, Harvester, etc.
  hourlyRate: Number,
  ownerPhone: String,
  description: String,
  address: String, // Storing the text address now
  image: String,   // Store the filename of the uploaded image
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number] // [Longitude, Latitude]
  },
  createdAt: { type: Date, default: Date.now }
});

EquipmentSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Equipment', EquipmentSchema);