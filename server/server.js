require("dotenv").config();

const app = require("./src/app");

const http = require("http");
const httpServer = http.createServer(app);
const { initSocket } = require("./src/socket/socket");

const io = initSocket(httpServer);
app.set("io", io);

const connectPostgres = require("./src/db/postgresdb");

const PORT = process.env.PORT;

async function startServer() {
  try {
    await connectPostgres();
    httpServer.listen(PORT, () => {
      console.log(`Server is running on port : ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error?.message || error);
    process.exit(1);
  }
}

startServer();
