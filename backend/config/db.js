const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce', {
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      family: 4, // Force IPv4, skip trying IPv6
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    mongoose.connection.on('error', err => {
      console.error('MongoDB connection error after initial connection:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected! Attempting to reconnect...');
    });
  } catch (error) {
    console.error(`MongoDB Initial Connection Error: ${error.message}`);
    // DO NOT process.exit(1). Let the server stay up to return 500 errors gracefully.
    // Mongoose will automatically try to reconnect if configured, or we can handle it.
  }
};

module.exports = connectDB;
