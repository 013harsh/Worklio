require("dotenv").config();
const mongoose = require("mongoose");

async function connectDB(res, req) {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("mongoDB is successfully connected");
  } catch (error) {
    console.log("db is not connected", error.message);
  }
}

module.exports = connectDB;
