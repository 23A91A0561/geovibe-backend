const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Zone = require('../models/Zone');

const dbFile = path.join(__dirname, '..', 'zones.json');

// Helper to read zones from local JSON file
const readLocalZones = () => {
  try {
    if (!fs.existsSync(dbFile)) {
      fs.writeFileSync(dbFile, JSON.stringify([], null, 2));
    }
    const data = fs.readFileSync(dbFile, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading local JSON database:', err);
    return [];
  }
};

// Helper to write zones to local JSON file
const writeLocalZones = (zones) => {
  try {
    fs.writeFileSync(dbFile, JSON.stringify(zones, null, 2));
  } catch (err) {
    console.error('Error writing local JSON database:', err);
  }
};

// Helper to convert mongoose/local schema to expected format
const formatZone = (zone) => {
  return {
    _id: zone._id || zone.id,
    name: zone.name,
    latitude: Number(zone.latitude),
    longitude: Number(zone.longitude),
    radius: Number(zone.radius),
    createdAt: zone.createdAt || new Date(),
  };
};

// @desc    Get all zones
// @route   GET /api/zones
// @access  Public
exports.getZones = async (req, res) => {
  try {
    // If MongoDB is not connected, use local file fallback
    if (mongoose.connection.readyState !== 1) {
      console.log('[Fallback Database] Reading zones from zones.json');
      const zones = readLocalZones();
      return res.status(200).json({
        success: true,
        count: zones.length,
        data: zones.map(formatZone),
      });
    }

    const zones = await Zone.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: zones.length,
      data: zones.map(formatZone),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message,
    });
  }
};

// @desc    Create a new zone
// @route   POST /api/zones
// @access  Public
exports.createZone = async (req, res) => {
  try {
    const { name, latitude, longitude, radius } = req.body;

    if (!name || latitude === undefined || longitude === undefined || !radius) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields: name, latitude, longitude, radius',
      });
    }

    // If MongoDB is not connected, use local file fallback
    if (mongoose.connection.readyState !== 1) {
      console.log('[Fallback Database] Creating zone in zones.json');
      const zones = readLocalZones();
      const newZone = {
        _id: new mongoose.Types.ObjectId().toString(),
        name,
        latitude: Number(latitude),
        longitude: Number(longitude),
        radius: Number(radius),
        createdAt: new Date(),
      };
      zones.unshift(newZone);
      writeLocalZones(zones);
      return res.status(201).json({
        success: true,
        data: formatZone(newZone),
      });
    }

    const zone = await Zone.create({
      name,
      latitude: Number(latitude),
      longitude: Number(longitude),
      radius: Number(radius),
    });

    res.status(201).json({
      success: true,
      data: formatZone(zone),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message,
    });
  }
};

// @desc    Delete a zone
// @route   DELETE /api/zones/:id
// @access  Public
exports.deleteZone = async (req, res) => {
  try {
    const { id } = req.params;

    // If MongoDB is not connected, use local file fallback
    if (mongoose.connection.readyState !== 1) {
      console.log('[Fallback Database] Deleting zone from zones.json');
      let zones = readLocalZones();
      const initialLength = zones.length;
      zones = zones.filter((z) => (z._id || z.id) !== id);

      if (zones.length === initialLength) {
        return res.status(404).json({
          success: false,
          error: 'Zone not found',
        });
      }

      writeLocalZones(zones);
      return res.status(200).json({
        success: true,
        data: {},
      });
    }

    const zone = await Zone.findById(id);

    if (!zone) {
      return res.status(404).json({
        success: false,
        error: 'Zone not found',
      });
    }

    await zone.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error: ' + error.message,
    });
  }
};
