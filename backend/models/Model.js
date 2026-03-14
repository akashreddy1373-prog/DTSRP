const mongoose = require('mongoose');

const layerSchema = new mongoose.Schema({
    layerName: { type: String, required: true },
    description: { type: String, required: true },
    order: { type: Number, required: true },
    highlightColor: { type: String }
});

const learningModelSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    category: { type: String },
    thumbnailImage: { type: String },
    model3DUrl: { type: String },
    audioExplanationUrl: { type: String },
    videoExplanationUrl: { type: String },
    layers: [layerSchema],
    tags: [{ type: String }],
    status: { type: String, enum: ['active', 'pending'], default: 'active' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LearningModel', learningModelSchema, 'learningmodels');
