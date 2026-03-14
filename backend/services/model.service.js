const NodeCache = require('node-cache');
const LearningModel = require('../models/Model');
const SearchHistory = require('../models/SearchHistory');

// Initialize cache with standard TTL of 3600 seconds (1 hour)
const modelCache = new NodeCache({ stdTTL: 3600 });

// Helper to capitalize words
const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Perform a cached search for models
 */
const searchModelsService = async (query, userId) => {
    if (userId || query) {
        SearchHistory.create({ userId, query }).catch(err => console.error('Error saving search history:', err));
    }

    const cacheKey = `search_${query.toLowerCase()}`;
    const cachedResult = modelCache.get(cacheKey);

    if (cachedResult) {
        return cachedResult;
    }

    // Perform case-insensitive, partial text search
    let models = await LearningModel.find({
        name: { $regex: query, $options: 'i' }
    });

    // Auto Create Object if Missing
    if (models.length === 0) {
        const placeholderName = capitalize(query);
        const placeholder = await LearningModel.create({
            name: placeholderName,
            description: "Learning model is being prepared.",
            status: "pending",
            category: "Unknown",
            tags: [query.toLowerCase()]
        });
        models = [placeholder];
    }

    // Cache the result
    modelCache.set(cacheKey, models);

    return models;
};

/**
 * Get a single model by name, with caching
 */
const getModelByNameService = async (name) => {
    const cacheKey = `model_${name.toLowerCase()}`;
    const cachedResult = modelCache.get(cacheKey);

    if (cachedResult) {
        return cachedResult;
    }

    let model = await LearningModel.findOne({
        name: { $regex: new RegExp(`^${name}$`, 'i') }
    });

    // Auto Create Object if Missing
    if (!model) {
        const placeholderName = capitalize(name);
        model = await LearningModel.create({
            name: placeholderName,
            description: "Learning model is being prepared.",
            status: "pending",
            category: "Unknown",
            tags: [name.toLowerCase()]
        });
    }

    // Cache the result
    modelCache.set(cacheKey, model);

    return model;
};

/**
 * Create a new model and invalidate relevant cache
 */
const createModelService = async (modelData) => {
    const newModel = await LearningModel.create(modelData);
    modelCache.flushAll(); // Clear all cache to reflect new item
    return newModel;
};

module.exports = {
    searchModelsService,
    getModelByNameService,
    createModelService
};
