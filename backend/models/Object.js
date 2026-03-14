const mongoose = require('mongoose');

const LayerSchema = new mongoose.Schema({
    layerName: String,
    layerDescription: String,
    layerDepth: Number,
    audioClipURL: String
});

const ObjectSchema = new mongoose.Schema({
    objectName: { type: String, required: true, index: true },
    category: String,
    modelURL: { type: String, required: true },
    videoURL: String,
    audioURL: String,
    description: String,
    layers: [LayerSchema],
    viewCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Object', ObjectSchema);
