require("dotenv").config();
const mongoose = require("mongoose");

async function connectDB() {
  const mongoUri = process.env.MONGO_URL;

  if (!mongoUri) {
    console.error(
      "MongoDB Error: MONGO_URL is not defined in environment variables.",
    );
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
  }
}

module.exports = connectDB;
