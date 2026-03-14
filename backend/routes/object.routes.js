const express = require('express');
const router = express.Router();
const objectController = require('../controllers/object.controller');

router.get('/:name', objectController.getObjectByName);

module.exports = router;
