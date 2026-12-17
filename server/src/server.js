require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();


const app = require('./app');
const mongoose = require('mongoose');
const { connectDatabase } = require('./config/db');

async function startServer() {
  await connectDatabase();
  const port = Number(process.env.PORT) || 3000;
  const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exitCode = 0;
    });
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
  return server;
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start server:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { startServer };