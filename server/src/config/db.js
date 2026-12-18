require('dns').setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');

async function connectDatabase(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is required');
  }
  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = { connectDatabase };