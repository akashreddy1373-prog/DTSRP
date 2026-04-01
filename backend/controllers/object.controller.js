const ObjectModel = require('../models/Object');
const mongoose = require('mongoose');
const pipelineService = require('../services/pipeline.service');

const mockData = {
    // Science
    "Atom": {
        objectName: "Atom", category: "Science", modelURL: "/models/atom.glb", videoURL: "/videos/atom-3d.mp4",
        description: "An atom is a particle that consists of a nucleus of protons and neutrons surrounded by an electromagnetically-bound cloud of electrons.",
        layers: [
            { layerName: 'Nucleus', layerDescription: 'The dense, massive center of the atom containing positively charged protons and neutral neutrons.' },
            { layerName: 'Electron Shells', layerDescription: 'Defined energy levels or orbits where electrons are most likely to be found.' }
        ]
    },
    "Molecule": {
        objectName: "Molecule", category: "Science", modelURL: "/models/molecule.glb", videoURL: "/videos/molecule.mp4",
        description: "A molecule is an electrically neutral group of two or more atoms held together by chemical bonds.",
        layers: [
            { layerName: 'Bonds', layerDescription: 'The connections holding the atoms together.' },
            { layerName: 'Atoms', layerDescription: 'The individual elemental units forming the molecule.' }
        ]
    },
    "Periodic Table": {
        objectName: "Periodic Table", category: "Science", modelURL: "/models/periodictable.glb", videoURL: "/videos/periodictable.mp4",
        description: "A tabular display of the chemical elements organized by atomic number, electron configuration, and recurring chemical properties.",
        layers: [
            { layerName: 'Metals', layerDescription: 'Elements that are typically hard, opaque, shiny, and have good electrical and thermal conductivity.' },
            { layerName: 'Nonmetals', layerDescription: 'Elements that are highly volatile, have low elasticity, and are good insulators of heat and electricity.' }
        ]
    },

    // Biology
    "Human Heart": {
        objectName: "Human Heart", category: "Biology", modelURL: "/models/heart.glb", videoURL: "/videos/human-heart.mp4",
        description: "The human heart is an organ that pumps blood throughout the body via the circulatory system.",
        layers: [
            { layerName: 'Right Atrium', layerDescription: 'Receives deoxygenated blood from the body.' },
            { layerName: 'Left Ventricle', layerDescription: 'Pumps oxygenated blood to the body.' }
        ]
    },
    "Human Brain": {
        objectName: "Human Brain", category: "Biology", modelURL: "/models/brain.glb", videoURL: "/videos/human-brain.mp4",
        description: "The human brain is the central organ of the human nervous system.",
        layers: [
            { layerName: 'Cerebral Cortex', layerDescription: 'The outermost layer of the brain, associated with higher-level processes.' },
            { layerName: 'Brainstem', layerDescription: 'Connects the cerebrum with the spinal cord.' }
        ]
    },
    "DNA Structure": {
        objectName: "DNA Structure", category: "Biology", modelURL: "/models/dna.glb", videoURL: "/videos/dna-structure.mp4",
        description: "Deoxyribonucleic acid is a polymer composed of two polynucleotide chains that coil around each other to form a double helix.",
        layers: [
            { layerName: 'Sugar-Phosphate Backbone', layerDescription: 'The structural framework of nucleic acids.' },
            { layerName: 'Base Pairs', layerDescription: 'The rungs of the DNA ladder forming hydrogen bonds.' }
        ]
    },

    // Astronomy
    "Solar System": {
        objectName: "Solar System", category: "Astronomy", modelURL: "/models/solarsystem.glb", videoURL: "/videos/solar-system.mp4",
        description: "The Solar System is the gravitationally bound system of the Sun and the objects that orbit it.",
        layers: [
            { layerName: 'Sun', layerDescription: 'The star at the center of the Solar System.' },
            { layerName: 'Planets', layerDescription: 'The major planetary bodies orbiting the Sun.' }
        ]
    },
    "Planet Earth": {
        objectName: "Planet Earth", category: "Astronomy", modelURL: "/models/earth.glb", videoURL: "/videos/earth.mp4",
        description: "Earth is the third planet from the Sun and the only astronomical object known to harbor life.",
        layers: [
            { layerName: 'Crust', layerDescription: 'The outermost solid shell of a rocky planet.' },
            { layerName: 'Mantle', layerDescription: 'A layer inside a planetary body bounded below by a core and above by a crust.' },
            { layerName: 'Core', layerDescription: 'The innermost geological layer of the planet.' }
        ]
    },
    "Black Hole": {
        objectName: "Black Hole", category: "Astronomy", modelURL: "/models/blackhole.glb", videoURL: "/videos/blackhole.mp4",
        description: "A region of spacetime where gravity is so strong that nothing, including light, can escape.",
        layers: [
            { layerName: 'Event Horizon', layerDescription: 'The boundary defining the region of space around a black hole from which nothing can escape.' },
            { layerName: 'Singularity', layerDescription: 'The center of a black hole where gravitational forces are compressed into an infinitely small point.' }
        ]
    },

    // Engineering
    "Jet Engine": {
        objectName: "Jet Engine", category: "Engineering", modelURL: "/models/jetengine.glb", videoURL: "/videos/jetengine.mp4",
        description: "A reaction engine discharging a fast-moving jet that generates thrust by jet propulsion.",
        layers: [
            { layerName: 'Compressor', layerDescription: 'Increases the pressure of the incoming air.' },
            { layerName: 'Combustion Chamber', layerDescription: 'Where fuel is continuously injected into the compressed air.' },
            { layerName: 'Turbine', layerDescription: 'Extracts energy from the hot, high-pressure gas.' }
        ]
    },
    "Electric Motor": {
        objectName: "Electric Motor", category: "Engineering", modelURL: "/models/motor.glb", videoURL: "/videos/motor.mp4",
        description: "An electrical machine that converts electrical energy into mechanical energy.",
        layers: [
            { layerName: 'Stator', layerDescription: 'The stationary part of the motor\'s electromagnetic circuit.' },
            { layerName: 'Rotor', layerDescription: 'The moving part of the electromagnetic system.' }
        ]
    },
    "Wind Turbine": {
        objectName: "Wind Turbine", category: "Engineering", modelURL: "/models/windturbine.glb", videoURL: "/videos/windturbine.mp4",
        description: "A device that converts the kinetic energy of wind into electrical energy.",
        layers: [
            { layerName: 'Blades', layerDescription: 'Capture the kinetic energy of the wind and turn it into mechanical energy.' },
            { layerName: 'Generator', layerDescription: 'Converts the mechanical energy from the spinning blades into electrical energy.' }
        ]
    }
};

const SearchHistory = require('../models/SearchHistory');

exports.getObjectByName = async (req, res) => {
    const name = req.params.name;
    const userId = req.user ? req.user._id : null; 
    const ipAddress = req.ip || req.connection.remoteAddress;

    // Helper to log search history
    const logSearch = async (objectFound, objectId = null) => {
        if (mongoose.connection.readyState === 1) {
            try {
                await SearchHistory.create({
                    userId,
                    searchTerm: name,
                    objectFound,
                    objectId,
                    ipAddress
                });
            } catch (err) {
                console.error("Failed to log search history:", err);
            }
        }
    };

    // Check Mock Data First
    const lowerName = name.toLowerCase();
    const objectKey = Object.keys(mockData).find(key => key.toLowerCase() === lowerName);

    if (objectKey) {
        let responseObj = mockData[objectKey];
        responseObj.videoURL = responseObj.videoURL || null;
        responseObj.audioURL = responseObj.audioURL || null;
        
        // Asynchronously log finding
        logSearch(true);
        return res.json(responseObj);
    }

    try {
        // Attempt DB lookup if mongoose connected
        if (mongoose.connection.readyState === 1) {
            const dbObj = await ObjectModel.findOne({ objectName: { $regex: new RegExp(`^${name}$`, 'i') } });
            if (dbObj) {
                dbObj.viewCount += 1;
                await dbObj.save();
                const responseObj = dbObj.toObject ? dbObj.toObject() : { ...dbObj._doc };
                responseObj.videoURL = responseObj.videoURL || null;
                responseObj.audioURL = responseObj.audioURL || null;
                
                logSearch(true, dbObj._id);
                return res.json(responseObj);
            }
        }
    } catch (e) {
        console.log("DB lookup skipped, using auto-generator");
    }

    // Log that we are initiating fallback generation (not found in DB yet)
    logSearch(false);

    // START GENERATION PIPELINE
    const status = pipelineService.checkStatus(name);

    if (status.status === 'not_found' || status.status === 'complete') {
        // Init generation
        pipelineService.startGeneration(name);
        return res.status(202).json(pipelineService.checkStatus(name));
    }

    // Return the currently generating state
    return res.status(202).json(status);
};

// Next-Gen Feature: Poll Generation Status
exports.getGenerationStatus = async (req, res) => {
    const name = req.params.name;
    const status = pipelineService.checkStatus(name);
    return res.json(status);
};

// Next-Gen Feature: Smart Search auto-complete
exports.searchObjects = async (req, res) => {
    const query = req.query.q || "";
    
    if (!query || query.length === 0) {
        return res.json([]);
    }

    try {
        let results = [];
        
        // Attempt DB search
        if (mongoose.connection.readyState === 1) {
            results = await ObjectModel.find({ 
                objectName: { $regex: query, $options: 'i' } 
            }).limit(5).select('objectName category description').lean();
        }

        if (results.length > 0) {
            return res.json(results);
        }
    } catch (e) {
        console.log("DB search failed, falling back to mockData");
    }

    // Fallback to mockData semantic search mapping
    const lowerQuery = query.toLowerCase();
    const mockResults = Object.values(mockData).filter(obj => 
        obj.objectName.toLowerCase().includes(lowerQuery) || 
        obj.description.toLowerCase().includes(lowerQuery) ||
        (obj.category && obj.category.toLowerCase().includes(lowerQuery))
    ).slice(0, 5).map(o => ({
        objectName: o.objectName,
        category: o.category,
        description: o.description
    }));

    return res.json(mockResults);
};

// Next-Gen Feature: AI Assisted Suggestions
exports.getRecommendations = async (req, res) => {
    const relatedTo = req.query.topic || "";
    const exclude = req.query.exclude || "";

    try {
        // Find category of the related topic
        const sourceObj = Object.values(mockData).find(o => o.objectName.toLowerCase() === relatedTo.toLowerCase());
        
        let pool = Object.values(mockData);
        
        if (sourceObj && sourceObj.category) {
            // Prioritize same category items first
            pool = [
                ...pool.filter(o => o.category === sourceObj.category),
                ...pool.filter(o => o.category !== sourceObj.category)
            ];
        } else {
            // Shuffle pure randomly
            pool = pool.sort(() => 0.5 - Math.random());
        }

        // Filter out the excluded current viewing object
        const recommendations = pool.filter(o => o.objectName.toLowerCase() !== exclude.toLowerCase()).slice(0, 3).map(o => ({
            name: o.objectName,
            category: o.category
        }));

        return res.json(recommendations);

    } catch (e) {
        return res.json([
            { name: "Atom", category: "Science" },
            { name: "Solar System", category: "Astronomy" },
            { name: "Human Brain", category: "Biology" }
        ]);
    }
};

// Next-Gen Feature: Save Generated Video
exports.uploadGeneratedVideo = async (req, res) => {
    try {
        const name = req.params.name;
        if (!req.file) {
            return res.status(400).json({ error: 'No video file provided' });
        }

        // The path relative to public folder (e.g., /videos/Atom-xxxx.webm)
        const videoURL = `/videos/${req.file.filename}`;

        // 1. Update MockData if it exists there
        const lowerName = name.toLowerCase();
        const objectKey = Object.keys(mockData).find(key => key.toLowerCase() === lowerName);
        if (objectKey) {
            if (!mockData[objectKey].videoURL || mockData[objectKey].videoURL.includes('mp4')) {
                mockData[objectKey].videoURL = videoURL;
            }
        }

        // 2. Update Database if connected
        if (mongoose.connection.readyState === 1) {
            await ObjectModel.findOneAndUpdate(
                { objectName: { $regex: new RegExp(`^${name}$`, 'i') } },
                { $set: { videoURL: videoURL } },
                { new: true, upsert: true }
            );
        }

        pipelineService.completeGeneration(name);

        return res.status(200).json({ 
            message: 'Video cached successfully',
            videoURL: videoURL
        });
    } catch (err) {
        console.error("Error uploading video:", err);
        return res.status(500).json({ error: 'Server error saving video' });
    }
};

