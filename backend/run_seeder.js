const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedData = require('./utils/seeder');

dotenv.config();

const runSeeder = async () => {
  await connectDB();
  await seedData();
  console.log('Seeder finished.');
  process.exit(0);
};

runSeeder();
