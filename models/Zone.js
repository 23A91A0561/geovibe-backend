const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a zone name'],
    trim: true,
  },
  latitude: {
    type: Number,
    required: [true, 'Please add latitude'],
  },
  longitude: {
    type: Number,
    required: [true, 'Please add longitude'],
  },
  radius: {
    type: Number,
    required: [true, 'Please add a radius in meters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Zone', zoneSchema);
