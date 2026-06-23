const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const seedData = require('../utils/seeder');

// Load environment variables
dotenv.config();

const runSeed = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('Database connected successfully for seeding.');

    // Run the main seeder
    await seedData();

    console.log('Database seeding process completed.');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding process failed:', error);
    process.exit(1);
  }
};

runSeed();
