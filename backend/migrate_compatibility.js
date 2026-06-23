const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const migrateProducts = async () => {
  try {
    console.log('Connecting to MongoDB...', process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce');
    console.log('MongoDB Connected');

    const products = await Product.find({});
    let updatedCount = 0;

    for (let product of products) {
      let needsUpdate = false;
      const cat = product.category || '';
      const name = (product.name || '').toLowerCase();
      const desc = (product.description || '').toLowerCase();
      
      // Default Hair Compatibility
      if (cat === 'Hair Care' && (!product.hairCompatibility || product.hairCompatibility.length === 0)) {
        const hCompat = [];
        if (name.includes('dry') || desc.includes('dry')) hCompat.push('Dry Hair');
        if (name.includes('damage') || desc.includes('damage')) hCompat.push('Damaged Hair');
        if (name.includes('frizz') || desc.includes('frizz')) hCompat.push('Frizzy Hair');
        if (name.includes('curl') || desc.includes('curl')) hCompat.push('Curly Hair');
        if (name.includes('oil') || desc.includes('oil')) hCompat.push('Oily Hair');
        if (name.includes('fall') || desc.includes('fall')) hCompat.push('Hair Fall');
        if (name.includes('dandruff') || desc.includes('dandruff')) hCompat.push('Dandruff');
        
        if (hCompat.length === 0) hCompat.push('Normal Hair'); // Fallback

        product.hairCompatibility = hCompat;
        needsUpdate = true;
      }

      // Default Skin Compatibility
      if ((cat === 'Skincare' || cat === 'Body Care' || cat === 'Feminine Hygiene' || cat === 'Makeup') && 
          (!product.skinCompatibility || product.skinCompatibility.length === 0)) {
        const sCompat = [];
        if (name.includes('dry') || desc.includes('dry')) sCompat.push('Dry Skin');
        if (name.includes('oil') || desc.includes('oil')) sCompat.push('Oily Skin');
        if (name.includes('sensitive') || desc.includes('sensitive')) sCompat.push('Sensitive Skin');
        if (name.includes('acne') || desc.includes('acne') || name.includes('blemish')) sCompat.push('Acne Prone Skin');
        if (name.includes('anti-aging') || desc.includes('aging') || name.includes('youth')) sCompat.push('Mature Skin');
        
        if (sCompat.length === 0) sCompat.push('All Skin Types'); // Fallback

        product.skinCompatibility = sCompat;
        needsUpdate = true;
      }

      if (needsUpdate) {
        await product.save();
        updatedCount++;
      }
    }

    console.log(`Migration completed. Updated ${updatedCount} products.`);
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrateProducts();
