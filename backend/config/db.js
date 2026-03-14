const mongoose = require("mongoose");

const connectDB = async () => {
  let isConnected = false;

  while (!isConnected) {
    try {
      console.log("Connecting to MongoDB...");
      if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI environment variable is missing.");
      }
      await mongoose.connect(process.env.MONGO_URI);
      console.log("MongoDB connected successfully");
      isConnected = true;
    } catch (error) {
      if (error.message.includes("bad auth") || error.name === "MongoServerError") {
        console.error("Error: bad auth : Authentication failed.");
      } else if (error.message.includes("ENOTFOUND")) {
        console.error(`Error: querySrv ENOTFOUND ${error.hostname || "invalid cluster domain"}`);
      } else {
        console.error(`Error: ${error.message}`);
      }
      console.error("Database connection failed. Retrying in 5 seconds.");
      
      // Wait 5 seconds before retrying
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
};

// Handle connection events after initial connection
mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB connection dropped. Retrying...");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected successfully.");
});

module.exports = connectDB;