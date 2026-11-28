require("dotenv").config();

const app = require("./src/app");

const http = require("http");
const httpServer = http.createServer(app);

const connectMongoDB = require("./src/db/db");
const connectPostgres = require("./src/db/postgresdb");

const PORT = process.env.PORT;

async function startServer() {
  try {
    await Promise.all([connectMongoDB(), connectPostgres()]);
    httpServer.listen(PORT, () => {
      console.log(`Server is running on port : ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
