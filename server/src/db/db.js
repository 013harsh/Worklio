require("dotenv").config();
const mongoose = require("mongoose");

async function connectMongoDB() {
  const mongoUri = process.env.MONGO_URL;

  if (!mongoUri) {
    throw new Error("MONGO_URL is not defined in environment variables.");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");
}

module.exports = connectMongoDB;
