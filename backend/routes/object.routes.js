const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const objectController = require('../controllers/object.controller');

// Make sure public/videos exists
const uploadDir = path.join(__dirname, '../public/videos');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Set up storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // e.g., Atom-168123456.webm
        cb(null, `${req.params.name}-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage: storage });

router.get('/:name', objectController.getObjectByName);
router.post('/:name/upload-video', upload.single('video'), objectController.uploadGeneratedVideo);

module.exports = router;
