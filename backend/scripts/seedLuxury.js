const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const User = require('../models/User');

// Load environment variables
dotenv.config({ path: '../.env' }); // Adjust path to root or backend folder if needed

const luxuryProducts = [
  {
    name: 'Shea Butter Deep Nourishing Body Lotion',
    brand: 'The Women Company',
    category: 'Body Care',
    description: 'A rich, creamy body lotion infused with cold-pressed organic shea butter and pure almond oil. Provides 24-hour intense hydration, restoring natural skin elasticity and leaving a soft satin glow.',
    price: 799,
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80'
    ],
    countInStock: 60,
    sizes: ['200ml', '400ml'],
    colors: ['Standard'],
  },
  {
    name: 'Pure Argan Oil Repair Hair Mask',
    brand: 'The Women Company',
    category: 'Hair Care',
    description: 'An intensive hair repair treatment containing pure Moroccan argan oil, keratin, and botanical extracts. Rebuilds weak, damaged hair fibers, reduces frizz, and restores brilliant shine.',
    price: 1299,
    image: 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=600&q=80'
    ],
    countInStock: 40,
    sizes: ['150g', '300g'],
    colors: ['Standard'],
  },
  {
    name: 'Rosewater & Chamomile Hydrating Mist',
    brand: 'The Women Company',
    category: 'Skincare',
    description: 'A soothing facial mist distilled from organic Damask rose petals and calming German chamomile. Balances, hydrates, and refreshes the skin, serving as the perfect midday skin pick-me-up.',
    price: 899,
    image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80'
    ],
    countInStock: 50,
    sizes: ['100ml'],
    colors: ['Standard'],
  },
  {
    name: 'Organic Coconut Oil Body Polish Scrub',
    brand: 'The Women Company',
    category: 'Body Care',
    description: 'A gentle exfoliating body scrub crafted with organic virgin coconut oil and fine brown sugar crystals. Gently polishes away dry, dead skin cells to reveal exceptionally soft and radiant skin.',
    price: 1099,
    image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80'
    ],
    countInStock: 35,
    sizes: ['250g'],
    colors: ['Standard'],
  },
  {
    name: 'French Lavender Calming Sleep Oil',
    brand: 'The Women Company',
    category: 'Aromatherapy',
    description: 'A luxurious face and body elixir infused with pure French lavender essential oil and evening primrose extract. Induces deep relaxation and supports overnight skin cell rejuvenation.',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=600&q=80'
    ],
    countInStock: 45,
    sizes: ['50ml'],
    colors: ['Standard'],
  }
];

const seedLuxuryProducts = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce';
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected to seed luxury products...');

    // Find default admin owner
    let adminUser = await User.findOne({ email: 'admin@thewomencompany.com' });
    if (!adminUser) {
      adminUser = await User.findOne({ isAdmin: true });
    }

    if (!adminUser) {
      console.log('No admin user found. Please run the main app seeder first to create an admin user.');
      process.exit(1);
    }

    const productsWithUser = luxuryProducts.map((p) => ({
      ...p,
      user: adminUser._id,
    }));

    await Product.insertMany(productsWithUser);
    console.log('Successfully seeded 5 luxury placeholders into the database!');
    process.exit();
  } catch (error) {
    console.error(`Error seeding luxury products: ${error.message}`);
    process.exit(1);
  }
};

seedLuxuryProducts();
