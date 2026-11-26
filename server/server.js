require("dotenv").config();
const { Server } = require("http");
const app = require("./src/app");
const connectDB = require("./src/db/db");

const httpserver = require("http").createServer(app);

connectDB();

httpserver.listen("3001", () => {
  console.log("server connected");
});
