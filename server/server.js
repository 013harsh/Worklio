require("dotenv").config();
const app = require("./src/app");

const connectDB = require("./src/db/db");
const postgresDB = require("./src/db/postgresdb");

const httpserver = require("http").createServer(app);

const PORT = process.env.PORT;

async function startServer() {
  await Promise.all([connectDB(), postgresDB()]);

  httpserver.listen(PORT, () => {
    console.log("Server is running on port");
  });
}

startServer();
