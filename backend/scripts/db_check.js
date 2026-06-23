const mongoose = require('mongoose');
const Product = require('../models/Product');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce')
  .then(async () => {
    const count = await Product.countDocuments();
    const missingImage = await Product.countDocuments({
      $or: [
        { image: '' },
        { image: { $exists: false } },
        { image: null },
        { images: { $size: 0 } },
        { images: { $exists: false } }
      ]
    });
    console.log(`Verification Results:`);
    console.log(`- Total Products in Database: ${count}`);
    console.log(`- Products with missing or empty image/gallery fields: ${missingImage}`);
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection failed:', err);
    process.exit(1);
  });
