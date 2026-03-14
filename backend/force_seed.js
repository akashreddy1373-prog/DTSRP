require('dotenv').config();
const mongoose = require('mongoose');
const seedDatabase = require('./config/seed');
const LearningModel = require('./models/Model');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to MongoDB.");
    await LearningModel.deleteMany({});
    console.log("Deleted old models.");
    await seedDatabase();
    console.log("Forced Seeding Complete.");
    process.exit(0);
}).catch(console.error);
