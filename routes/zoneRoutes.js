const express = require('express');
const router = express.Router();
const { getZones, createZone, deleteZone } = require('../controllers/zoneController');

router.route('/')
  .get(getZones)
  .post(createZone);

router.route('/:id')
  .delete(deleteZone);

module.exports = router;
