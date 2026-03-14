const mongoose = require('mongoose');
const LearningModel = require('../models/Model');

const seedData = [
    {
        name: "Atom",
        description: "The smallest unit of matter.",
        category: "Science",
        thumbnailImage: "/images/atom.png",
        model3DUrl: "/models/atom.glb",
        audioExplanationUrl: "/audio/atom.mp3",
        videoExplanationUrl: "/videos/atom.mp4",
        status: "active",
        layers: [
            {
                layerName: "Electron",
                description: "Negatively charged particle orbiting the nucleus",
                order: 1,
                highlightColor: "#00FFFF"
            },
            {
                layerName: "Proton",
                description: "Positively charged particle located in the nucleus",
                order: 2,
                highlightColor: "#FF0000"
            },
            {
                layerName: "Neutron",
                description: "Neutral particle located in the nucleus",
                order: 3,
                highlightColor: "#AAAAAA"
            }
        ],
        tags: ["chemistry", "physics"]
    },
    {
        name: "Human Heart",
        description: "The human heart is a muscular organ that pumps blood.",
        category: "Biology",
        thumbnailImage: "/images/heart.png",
        model3DUrl: "/models/heart.glb",
        audioExplanationUrl: "/audio/human-heart.mp3",
        videoExplanationUrl: "/videos/human-heart.mp4",
        status: "active",
        layers: [
            { layerName: "Right Atrium", description: "Receives deoxygenated blood.", order: 1, highlightColor: "#0000FF" },
            { layerName: "Left Ventricle", description: "Pumps oxygenated blood.", order: 2, highlightColor: "#FF0000" }
        ],
        tags: ["anatomy", "medical"]
    },
    {
        name: "Cube",
        description: "A regular solid having six congruent square faces.",
        category: "Math",
        thumbnailImage: "/images/cube.png",
        model3DUrl: "/models/cube.glb",
        audioExplanationUrl: "/audio/cube.mp3",
        videoExplanationUrl: "/videos/cube.mp4",
        status: "active",
        layers: [
            { layerName: "Face", description: "A flat surface of the 3D shape.", order: 1, highlightColor: "#00FF00" },
            { layerName: "Edge", description: "The line where two faces meet.", order: 2, highlightColor: "#0000FF" },
            { layerName: "Vertex", description: "The corner point where edges meet.", order: 3, highlightColor: "#FF0000" }
        ],
        tags: ["geometry", "shape"]
    },
    {
        name: "Solar System",
        description: "The gravitationally bound system of the Sun and objects that orbit it.",
        category: "Astronomy",
        thumbnailImage: "/images/solarsystem.png",
        model3DUrl: "/models/solarsystem.glb",
        audioExplanationUrl: "/audio/solar-system.mp3",
        videoExplanationUrl: "/videos/solar-system.mp4",
        status: "active",
        layers: [
            { layerName: "Sun", description: "The star at the center of the Solar System.", order: 1, highlightColor: "#FFA500" },
            { layerName: "Inner Planets", description: "Terrestrial planets like Earth and Mars.", order: 2, highlightColor: "#8B4513" }
        ],
        tags: ["space", "planets"]
    },
    {
        name: "DNA Structure",
        description: "The molecule that carries genetic instructions.",
        category: "Biology",
        thumbnailImage: "/images/dna.png",
        model3DUrl: "/models/dna.glb",
        audioExplanationUrl: "/audio/dna.mp3",
        videoExplanationUrl: "/videos/dna.mp4",
        status: "active",
        layers: [
            { layerName: "Adenine", description: "A nucleobase that pairs with Thymine.", order: 1, highlightColor: "#FF0000" },
            { layerName: "Thymine", description: "A nucleobase that pairs with Adenine.", order: 2, highlightColor: "#00FF00" },
            { layerName: "Sugar-Phosphate Backbone", description: "Structural framework of nucleic acids.", order: 3, highlightColor: "#0000FF" }
        ],
        tags: ["genetics", "molecule"]
    }
];

const seedDatabase = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            const count = await LearningModel.countDocuments();
            if (count === 0) {
                console.log('📦 Database is empty. Seeding starting data...');
                await LearningModel.insertMany(seedData);
                console.log('✅ Seeding completed successfully.');
            } else {
                console.log('📦 Database already seeded.');
            }
        }
    } catch (error) {
        console.error('❌ Seeding Failed:', error.message);
    }
};

module.exports = seedDatabase;
