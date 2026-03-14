const express = require('express');
const router = express.Router();
const objectController = require('../controllers/object.controller');

// @route   GET /api/models/search?q=query
// @desc    Search models using the new semantic/fallback search
// @access  Public
router.get('/search', objectController.searchObjects);

// @route   GET /api/models/recommendations?topic=name
// @desc    Get recommendations
// @access  Public
router.get('/recommendations', objectController.getRecommendations);

// @route   GET /api/models/:name/status
// @desc    Poll generation status
// @access  Public
router.get('/:name/status', objectController.getGenerationStatus);

// @route   GET /api/models/:name
// @desc    Get model by name (using mockData fallback or generation)
// @access  Public
router.get('/:name', objectController.getObjectByName);

module.exports = router;
