const mongoose = require('mongoose');

const SearchHistorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    searchTerm: { type: String, required: true },
    objectFound: { type: Boolean, default: false },
    objectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Object' },
    ipAddress: String, // Useful if userId is not present (guest)
}, { timestamps: true });

module.exports = mongoose.model('SearchHistory', SearchHistorySchema);
