const { searchModelsService, getModelByNameService, createModelService } = require('../services/model.service');
const logger = require('../utils/logger');

// @desc    Search models
// @route   GET /api/models/search?q=query
// @access  Public
const searchModels = async (req, res, next) => {
    try {
        const query = req.query.q || '';
        if (!query) {
            return res.status(400).json({ success: false, message: 'Search query is required' });
        }

        const userId = req.user ? req.user._id : null;
        const models = await searchModelsService(query, userId);

        res.status(200).json({ success: true, count: models.length, data: models });
    } catch (error) {
        logger.error(`Search Models Error: ${error.message}`);
        next(error);
    }
};

// @desc    Get model by name
// @route   GET /api/models/:name
// @access  Public
const getModelByName = async (req, res, next) => {
    try {
        const { name } = req.params;
        const model = await getModelByNameService(name);

        res.status(200).json({ success: true, data: model });
    } catch (error) {
        logger.error(`Get Model By Name Error: ${error.message}`);
        next(error);
    }
};

// @desc    Create new model
// @route   POST /api/models
// @access  Private/Admin
const createModel = async (req, res, next) => {
    try {
        const newModel = await createModelService(req.body);
        res.status(201).json({ success: true, data: newModel });
    } catch (error) {
        logger.error(`Create Model Error: ${error.message}`);
        next(error);
    }
};

module.exports = {
    searchModels,
    getModelByName,
    createModel
};
