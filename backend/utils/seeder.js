const User = require('../models/User');
const Product = require('../models/Product');

const seedData = async () => {
  try {
    // Check if admin user exists
    let adminUser = await User.findOne({ email: 'admin@thewomencompany.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Admin Owner',
        email: 'admin@thewomencompany.com',
        password: 'password123',
        isAdmin: true,
        isVerified: true,
      });
      console.log('Admin user seeded.');
    }

    // Check if customer user exists
    let customerUser = await User.findOne({ email: 'customer@thewomencompany.com' });
    if (!customerUser) {
      await User.create({
        name: 'Jane Doe',
        email: 'customer@thewomencompany.com',
        password: 'password123',
        isAdmin: false,
        isVerified: true,
      });
      console.log('Customer user seeded.');
    }

    // Clear all existing products
    await Product.deleteMany({});
    console.log('Cleared all existing products.');

    const productsList = [];

    // Helper to generate mock reviews
    const createMockReviews = (name, baseRating) => {
      const comments = [
        "Absolutely love this product! It feels so premium and works wonders.",
        "Very gentle on my skin, and the fragrance is divine. Will buy again.",
        "Highly recommend. Value for money and great quality.",
        "Good packaging, fast delivery. Product is decent.",
        "My skin has never felt better. 100% worth the hype!"
      ];
      const reviewers = ["Ananya Sharma", "Priyah Patel", "Meera Nair", "Sneha Rao", "Rohan Das"];
      const reviews = [];
      const numReviews = Math.floor(Math.random() * 4) + 2; // 2 to 5 reviews
      
      let totalRating = 0;
      for (let i = 0; i < numReviews; i++) {
        const rating = Math.min(5, Math.max(3, Math.round(baseRating + (Math.random() - 0.5) * 1.5)));
        totalRating += rating;
        reviews.push({
          name: reviewers[i],
          rating: rating,
          comment: comments[i % comments.length],
          user: customerUser ? customerUser._id : adminUser._id,
          createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000)
        });
      }
      return {
        reviews,
        rating: Number((totalRating / numReviews).toFixed(1)),
        numReviews
      };
    };

    // Helper to add products
    const addProduct = (p) => {
      const reviewStats = createMockReviews(p.name, p.baseRating || 4.5);
      const discount = p.discountPercentage || 0;
      const originalPrice = p.originalPrice;
      const price = Math.round(originalPrice * (1 - discount / 100));

      productsList.push({
        user: adminUser._id,
        name: p.name,
        image: p.image,
        images: p.images || [p.image],
        description: p.description,
        brand: p.brand,
        category: p.category,
        subCategory: p.subCategory,
        originalPrice,
        price,
        discountPercentage: discount,
        countInStock: p.countInStock || 100,
        sizes: p.sizes || [],
        colors: p.colors || [],
        fragrances: p.fragrances || [],
        packSizes: p.packSizes || [],
        ingredients: p.ingredients || ["Purified Water", "Organic Extract", "Essential Oils"],
        benefits: p.benefits || ["Nourishes the skin", "Restores hydration", "Provides natural glow"],
        skinTypes: p.skinTypes || ["All Skin Types"],
        skinCompatibility: p.skinTypes || ["All Skin Types"],
        hairTypes: p.hairTypes || [],
        hairCompatibility: p.hairTypes || [],
        reviews: reviewStats.reviews,
        rating: reviewStats.rating,
        numReviews: reviewStats.numReviews
      });
    };

    // ==========================================
    // 1. BODY CARE (13 Products)
    // ==========================================
    const bodyCareImages = [
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1552046122-03184de85e08?auto=format&fit=crop&w=600&q=80'
    ];

    // Body Washes
    const fragrances = ['Rose', 'Lavender', 'Aloe Vera', 'Strawberry', 'Vanilla', 'Coconut', 'Citrus', 'Jasmine'];
    const washes = [
      { name: "Satin Touch Creamy Body Wash - Rose", fragrance: "Rose", brand: "The Women Company", originalPrice: 499, discount: 15, imgIdx: 0 },
      { name: "French Lavender Calming Body Wash", fragrance: "Lavender", brand: "The Women Company", originalPrice: 499, discount: 20, imgIdx: 1 },
      { name: "HydraGlow Aloe Vera Shower Gel", fragrance: "Aloe Vera", brand: "Aura Skincare", originalPrice: 399, discount: 10, imgIdx: 2 },
      { name: "Strawberry Burst Fresh Shower Gel", fragrance: "Strawberry", brand: "Sirona", originalPrice: 449, discount: 12, imgIdx: 3 }
    ];
    washes.forEach(w => {
      addProduct({
        name: w.name,
        brand: w.brand,
        category: "Body Care",
        subCategory: "Body Wash",
        image: bodyCareImages[w.imgIdx],
        images: [bodyCareImages[w.imgIdx], bodyCareImages[(w.imgIdx + 1) % 6]],
        description: `Gently cleanse and nourish your skin with our premium ${w.fragrance} Body Wash. Formulated with skin-conditioning botanicals, it leaves your skin soft, refreshed, and lightly scented.`,
        originalPrice: w.originalPrice,
        discountPercentage: w.discount,
        sizes: ["100ml", "250ml", "500ml"],
        fragrances: fragrances,
        benefits: ["Cleanses without stripping moisture", "Provides calming aroma therapeutic experience", "Deeply hydrates the skin barrier"],
        ingredients: ["Purified Water", `${w.fragrance} Hydrosol`, "Cocamidopropyl Betaine", "Organic Aloe Barbadensis Leaf Juice", "Vitamin E Acetate"]
      });
    });

    // Body Lotions
    const lotions = [
      { name: "Shea Butter Deep Moisturizing Lotion", type: "Moisturizing", originalPrice: 599, discount: 15, imgIdx: 4 },
      { name: "Cherry Blossom Glow Whitening Care Lotion", type: "Whitening", originalPrice: 699, discount: 25, imgIdx: 3 },
      { name: "Oat & Honey Sensitive Skin Lotion", type: "Sensitive Skin", originalPrice: 549, discount: 10, imgIdx: 2 }
    ];
    lotions.forEach(l => {
      addProduct({
        name: l.name,
        brand: "The Women Company",
        category: "Body Care",
        subCategory: "Body Lotion",
        image: bodyCareImages[l.imgIdx],
        images: [bodyCareImages[l.imgIdx], bodyCareImages[(l.imgIdx + 2) % 6]],
        description: `Indulge in our advanced ${l.type} Body Lotion, crafted to absorb quickly and hydrate deeply. Perfect for daily use to combat dryness and enhance skin texture.`,
        originalPrice: l.originalPrice,
        discountPercentage: l.discount,
        sizes: ["200ml", "400ml"],
        skinTypes: l.type === "Sensitive Skin" ? ["Sensitive", "All Skin Types"] : ["All Skin Types"],
        benefits: ["Restores skin elasticity", "Absorbs quickly without sticky residue", "Provides 48H locking hydration"],
        ingredients: ["Water", "Organic Shea Butter", "Glycerin", "Caprylic Triglyceride", "Phenoxyethanol"]
      });
    });

    // Body Scrubs
    const scrubs = [
      { name: "Espresso Boost Exfoliating Coffee Scrub", type: "Coffee", originalPrice: 499, discount: 20, imgIdx: 0 },
      { name: "Brown Sugar Botanical Polish Scrub", type: "Sugar", originalPrice: 449, discount: 15, imgIdx: 4 },
      { name: "Matcha & Green Tea Detox Scrub", type: "Herbal", originalPrice: 549, discount: 18, imgIdx: 1 }
    ];
    scrubs.forEach(s => {
      addProduct({
        name: s.name,
        brand: "Aura Skincare",
        category: "Body Care",
        subCategory: "Body Scrub",
        image: bodyCareImages[s.imgIdx],
        description: `Gently polish away dry, dead skin with our luxury ${s.type} Body Scrub. Exfoliates effectively to unveil silky smooth, soft, and radiant skin underneath.`,
        originalPrice: s.originalPrice,
        discountPercentage: s.discount,
        sizes: ["200g"],
        benefits: ["Exfoliates dead skin cells", "Improves blood circulation", "Prepares skin for moisturization"],
        ingredients: [`${s.type} Granules`, "Cold Pressed Almond Oil", "Grape Seed Oil", "Essential Oils"]
      });
    });

    // Body Oils
    const oils = [
      { name: "Extra Virgin Organic Coconut Body Oil", type: "Coconut", originalPrice: 399, discount: 5, imgIdx: 4 },
      { name: "Sweet Almond Restorative Body Oil", type: "Almond", originalPrice: 499, discount: 10, imgIdx: 5 },
      { name: "Pure Argan Gold Hair & Body Oil", type: "Argan", originalPrice: 899, discount: 20, imgIdx: 2 },
      { name: "Rose Infused Glow Body Oil", type: "Rose", originalPrice: 599, discount: 15, imgIdx: 0 },
      { name: "French Lavender Soothing Sleep Body Oil", type: "Lavender", originalPrice: 599, discount: 15, imgIdx: 1 },
      { name: "Vitamin E Nourishing Skin Repair Oil", type: "Vitamin E", originalPrice: 499, discount: 12, imgIdx: 3 }
    ];
    oils.forEach(o => {
      addProduct({
        name: o.name,
        brand: "The Women Company",
        category: "Body Care",
        subCategory: "Body Oil",
        image: bodyCareImages[o.imgIdx],
        images: [bodyCareImages[o.imgIdx], bodyCareImages[(o.imgIdx + 1) % 6]],
        description: `Multi-use premium ${o.type} Oil designed for dry body skin and hair care. Infuses pure nourishing lipids, vitamins, and antioxidants.`,
        originalPrice: o.originalPrice,
        discountPercentage: o.discount,
        sizes: ["100ml", "200ml"],
        benefits: ["Locks in deep body moisture", "Strengthens dry hair strands", "Improves skin luminosity"],
        ingredients: [`100% Pure ${o.type} Oil`, "Vitamin E Oil"]
      });
    });

    // ==========================================
    // 2. FEMININE HYGIENE (13 Products)
    // ==========================================
    const hygieneImages = [
      'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1563132337-f159f484226c?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1552046122-03184de85e08?auto=format&fit=crop&w=600&q=80'
    ];

    // Sanitary Pads
    const padBrands = ["The Women Company", "Nua", "Carmesi", "Whisper Organic"];
    const pads = [
      { name: "100% Organic Cotton Sanitary Pads", brand: "The Women Company", originalPrice: 299, discount: 10, imgIdx: 0 },
      { name: "Ultra-Thin Breathable Soft Pads", brand: "Nua", originalPrice: 349, discount: 15, imgIdx: 1 },
      { name: "Heavy Flow XXL Protection Pads", brand: "Carmesi", originalPrice: 399, discount: 20, imgIdx: 0 },
      { name: "Overnight Comfort Secure Pads", brand: "The Women Company", originalPrice: 429, discount: 12, imgIdx: 3 }
    ];
    pads.forEach(p => {
      addProduct({
        name: p.name,
        brand: p.brand,
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: hygieneImages[p.imgIdx],
        description: `Experience leakage-free periods with our premium ${p.brand} sanitary pads. Crafted from natural organic fibers, they are rash-free, biodegradable, and highly absorbent.`,
        originalPrice: p.originalPrice,
        discountPercentage: p.discount,
        sizes: ["Regular", "Large", "XL", "XXL", "Overnight"],
        packSizes: ["6 pads", "10 pads", "20 pads", "40 pads"],
        benefits: ["100% Rash-free protection", "Breathable organic top sheet", "Highly absorbent core prevents leakages"],
        ingredients: ["Certified Organic Cotton", "Biodegradable Backsheet", "Non-Toxic Adhesive"]
      });
    });

    // Tampons
    const tampons = [
      { name: "Premium Organic Cotton Tampons - Regular", type: "Regular", originalPrice: 320, discount: 10 },
      { name: "Premium Organic Cotton Tampons - Super", type: "Super", originalPrice: 350, discount: 15 },
      { name: "Super Plus Leak-Proof Tampons", type: "Super Plus", originalPrice: 380, discount: 12 }
    ];
    tampons.forEach(t => {
      addProduct({
        name: t.name,
        brand: "The Women Company",
        category: "Feminine Hygiene",
        subCategory: "Tampons",
        image: hygieneImages[1],
        description: `Highly comfortable organic cotton tampons with smooth applicators. Designed to expand evenly for 360-degree secure leak-proof protection.`,
        originalPrice: t.originalPrice,
        discountPercentage: t.discount,
        sizes: [t.type],
        packSizes: ["16 tampons", "32 tampons"],
        benefits: ["Chlorine-free organic cotton", "Cardboard applicator for easy insertion", "Compact and comfortable protection"]
      });
    });

    // Menstrual Cups
    const cups = [
      { name: "Silicone Menstrual Cup - Small", size: "S", originalPrice: 699, discount: 25 },
      { name: "Silicone Menstrual Cup - Medium", size: "M", originalPrice: 699, discount: 25 },
      { name: "Silicone Menstrual Cup - Large", size: "L", originalPrice: 699, discount: 25 }
    ];
    cups.forEach(c => {
      addProduct({
        name: c.name,
        brand: "The Women Company",
        category: "Feminine Hygiene",
        subCategory: "Menstrual Cups",
        image: hygieneImages[2],
        description: `Made from 100% medical-grade silicone. Lasts up to 10 years, offering a sustainable, eco-friendly, and cost-effective period solution. Up to 12 hours of protection.`,
        originalPrice: c.originalPrice,
        discountPercentage: c.discount,
        sizes: ["S", "M", "L"],
        benefits: ["Eco-friendly and reusable for 10 years", "No chemical dyes or plastics", "12-hour leakproof design"],
        ingredients: ["100% Medical-Grade Platinum Liquid Silicone"]
      });
    });

    // Intimate Care
    const intimate = [
      { name: "pH Balanced Chamomile Intimate Wash", sub: "Intimate Wash", originalPrice: 399, discount: 15, imgIdx: 3 },
      { name: "Biodegradable Fresh Intimate Wipes", sub: "Intimate Wipes", originalPrice: 199, discount: 5, imgIdx: 3 },
      { name: "Dry Protect Comfort Intimate Powder", sub: "Intimate Powder", originalPrice: 249, discount: 10, imgIdx: 1 }
    ];
    intimate.forEach(i => {
      addProduct({
        name: i.name,
        brand: "The Women Company",
        category: "Feminine Hygiene",
        subCategory: "Intimate Care",
        image: hygieneImages[i.imgIdx],
        description: `Formulated specifically for the delicate intimate area. Keeps you fresh, clean, and irritation-free throughout the day without altering natural pH levels.`,
        originalPrice: i.originalPrice,
        discountPercentage: i.discount,
        sizes: ["100ml", "250ml"],
        benefits: ["Maintains natural pH 3.5 balance", "Alcohol-free and soap-free formula", "Prevents itching, odor, and rashes"],
        ingredients: ["Purified Water", "Lactic Acid", "Chamomile Extract", "Tea Tree Oil", "Sea Buckthorn Oil"]
      });
    });

    // ==========================================
    // 3. SKINCARE (13 Products)
    // ==========================================
    const skincareImages = [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80'
    ];

    // Face Wash
    const washesFace = [
      { name: "Salicylic Acid Acne Control Cleanser", type: "Acne Control", originalPrice: 349, discount: 10, imgIdx: 4 },
      { name: "Vitamin C Radiance Brightening Face Wash", type: "Brightening", originalPrice: 399, discount: 15, imgIdx: 2 },
      { name: "Gentle Hydrating Coconut Face Wash", type: "Hydrating", originalPrice: 349, discount: 8, imgIdx: 0 }
    ];
    washesFace.forEach(w => {
      addProduct({
        name: w.name,
        brand: "Aura Skincare",
        category: "Skincare",
        subCategory: "Face Wash",
        image: skincareImages[w.imgIdx],
        description: `Deeply cleanse your pores and refresh your skin with our premium ${w.type} Face Wash. Gentle on skin yet highly effective.`,
        originalPrice: w.originalPrice,
        discountPercentage: w.discount,
        sizes: ["100ml", "150ml"],
        skinTypes: w.type === "Acne Control" ? ["Oily", "Acne-Prone"] : ["All Skin Types"],
        benefits: ["Deep cleanses pores", "Removes makeup and excess sebum", "Leaves skin plump and soft"],
        ingredients: ["Purified Water", "Glycerin", "Sodium Lauroyl Sarcosinate", "Vitamin E", "Active Extract"]
      });
    });

    // Face Cream
    const creams = [
      { name: "Hyaluronic Acid Day Gel Moisturizer", type: "Moisturizer", originalPrice: 599, discount: 10, imgIdx: 2 },
      { name: "Overnight Repair Retinol Night Cream", type: "Night Cream", originalPrice: 799, discount: 20, imgIdx: 1 },
      { name: "Youth Restore Anti-Aging Cream", type: "Anti-Aging", originalPrice: 899, discount: 25, imgIdx: 2 }
    ];
    creams.forEach(c => {
      addProduct({
        name: c.name,
        brand: "Aura Skincare",
        category: "Skincare",
        subCategory: "Face Cream",
        image: skincareImages[c.imgIdx],
        description: `Highly active ${c.type} cream designed to restore skin barrier nutrition. Locks moisture and repairs fine lines for glowing skin.`,
        originalPrice: c.originalPrice,
        discountPercentage: c.discount,
        sizes: ["50g"],
        benefits: ["Boosts skin collagen production", "Provides intense deep cell hydration", "Improves elasticity and firmness"],
        ingredients: ["Aqua", "Hyaluronic Acid", "Retinol", "Ceramides", "Vitamin B3"]
      });
    });

    // Serums
    const serums = [
      { name: "15% Vitamin C Glow Brightening Serum", type: "Vitamin C", originalPrice: 699, discount: 15, imgIdx: 0 },
      { name: "10% Niacinamide Blemish Control Serum", type: "Niacinamide", originalPrice: 649, discount: 12, imgIdx: 1 },
      { name: "2% Hyaluronic Acid Hydrating Plump Serum", type: "Hyaluronic Acid", originalPrice: 599, discount: 10, imgIdx: 1 }
    ];
    serums.forEach(s => {
      addProduct({
        name: s.name,
        brand: "Aura Skincare",
        category: "Skincare",
        subCategory: "Face Serum",
        image: skincareImages[s.imgIdx],
        description: `Targeted facial treatment loaded with active concentration of ${s.type}. Fades marks, balances oil production, and plumps skin.`,
        originalPrice: s.originalPrice,
        discountPercentage: s.discount,
        sizes: ["30ml"],
        benefits: ["Fades dark spots & pigmentation", "Refines pores and regulates sebum", "Delivers glowing, hydrated skin"],
        ingredients: ["Purified Water", `${s.type}`, "Sodium Hyaluronate", "Allantoin", "Phenoxyethanol"]
      });
    });

    // Sunscreen
    const sunscreens = [
      { name: "Matte Shield Sunscreen SPF 30", spf: "SPF 30", originalPrice: 399, discount: 8, imgIdx: 3 },
      { name: "Daily Protection Ultralight Sunscreen SPF 50", spf: "SPF 50", originalPrice: 499, discount: 12, imgIdx: 3 },
      { name: "Aqua Sunscreen Hydrating Gel SPF 60", spf: "SPF 60", originalPrice: 549, discount: 15, imgIdx: 3 }
    ];
    sunscreens.forEach(s => {
      addProduct({
        name: s.name,
        brand: "Aura Skincare",
        category: "Skincare",
        subCategory: "Sunscreen",
        image: skincareImages[s.imgIdx],
        description: `Broad-spectrum UV protection cream with ${s.spf}. Lightweight gel-matte finish, absorbs instantly without a white cast.`,
        originalPrice: s.originalPrice,
        discountPercentage: s.discount,
        sizes: ["50g", "100g"],
        benefits: ["Broad spectrum UVA & UVB protection", "Matte finish perfect as makeup base", "Non-greasy, non-comedogenic"],
        ingredients: ["Octinoxate", "Zinc Oxide", "Titanium Dioxide", "Aloe Vera Extract", "Vitamin E"]
      });
    });

    // ==========================================
    // 4. HAIR CARE (13 Products)
    // ==========================================
    const hairImages = [
      'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1527735095043-197d94f7646b?auto=format&fit=crop&w=600&q=80'
    ];

    // Shampoos
    const shampoos = [
      { name: "Argan Oil Moisture Repair Shampoo", type: "Dry/Damaged Hair", originalPrice: 499, discount: 10, imgIdx: 0 },
      { name: "Tea Tree Purifying Anti-Dandruff Shampoo", type: "Oily Hair / Dandruff", originalPrice: 449, discount: 15, imgIdx: 1 },
      { name: "Onion Fall Defense Strength Shampoo", type: "Hair Fall", originalPrice: 499, discount: 12, imgIdx: 0 }
    ];
    shampoos.forEach(s => {
      addProduct({
        name: s.name,
        brand: "The Women Company",
        category: "Hair Care",
        subCategory: "Shampoo",
        image: hairImages[s.imgIdx],
        description: `Deeply cleanse, strengthen, and nourish your hair follicles with our specialized formula targeted for ${s.type}. Safe for color-treated hair.`,
        originalPrice: s.originalPrice,
        discountPercentage: s.discount,
        sizes: ["200ml", "400ml"],
        hairTypes: s.type.includes("Dry") ? ["Dry", "Damaged"] : ["Oily", "Normal"],
        benefits: ["Reduces hair breakage and split ends", "Gently cleanses scalp build-up", "Promotes silkier, softer strands"],
        ingredients: ["Water", "Sodium Lauroyl Methyl Isethionate", "Argan Oil", "Tea Tree Extract", "Keratin Protein"]
      });
    });

    // Conditioners
    const conditioners = [
      { name: "Argan Silk Smoothing Conditioner", type: "Frizzy Hair", originalPrice: 479, discount: 10, imgIdx: 1 },
      { name: "Keratin Volumizing Deep Conditioner", type: "Flat Hair", originalPrice: 499, discount: 12, imgIdx: 0 },
      { name: "Macadamia Hydrating Protect Conditioner", type: "Colored Hair", originalPrice: 529, discount: 15, imgIdx: 1 }
    ];
    conditioners.forEach(c => {
      addProduct({
        name: c.name,
        brand: "The Women Company",
        category: "Hair Care",
        subCategory: "Conditioner",
        image: hairImages[c.imgIdx],
        description: `Locks in hydration, seals cuticles, and detangles hair seamlessly. Protects your locks from heat damage and environmental frizz.`,
        originalPrice: c.originalPrice,
        discountPercentage: c.discount,
        sizes: ["200ml"],
        benefits: ["Locks in deep strand moisture", "Fights frizz for up to 48 hours", "Leaves hair smooth and easy to style"],
        ingredients: ["Water", "Cetyl Alcohol", "Behentrimonium Chloride", "Argan Oil", "Coconut Nucifera Extract"]
      });
    });

    // Hair Masks
    const masks = [
      { name: "Argan Intensive Repair Hair Mask", type: "Damaged Hair", originalPrice: 699, discount: 20, imgIdx: 2 },
      { name: "Coconut & Avocado Deep Conditioning Mask", type: "Dry Hair", originalPrice: 649, discount: 15, imgIdx: 2 },
      { name: "Onion & Biotin Hair Strengthening Mask", type: "Thinning Hair", originalPrice: 699, discount: 18, imgIdx: 2 }
    ];
    masks.forEach(m => {
      addProduct({
        name: m.name,
        brand: "The Women Company",
        category: "Hair Care",
        subCategory: "Hair Mask",
        image: hairImages[m.imgIdx],
        description: `Deep-penetrating mask that restores dry, damaged, and weak hair shafts. Weekly spa-like intensive care mask.`,
        originalPrice: m.originalPrice,
        discountPercentage: m.discount,
        sizes: ["200g"],
        benefits: ["Intense hair fiber repair", "Restores shine and softness", "Strengthens roots and reduces hair loss"],
        ingredients: ["Water", "Hydrolyzed Keratin", "Argan Seed Butter", "Coconut Butter", "Biotin"]
      });
    });

    // Hair Oils & Serums
    const hairOils = [
      { name: "Rosemary & Biotin Hair Growth Oil", type: "Hair Growth", originalPrice: 429, discount: 10, imgIdx: 1 },
      { name: "Onion & Black Seed Restorative Hair Oil", type: "Strengthening", originalPrice: 399, discount: 8, imgIdx: 0 },
      { name: "Keratin Heat Shield & Repair Hair Serum", type: "Frizz Control", originalPrice: 599, discount: 15, imgIdx: 1 }
    ];
    hairOils.forEach(o => {
      addProduct({
        name: o.name,
        brand: "The Women Company",
        category: "Hair Care",
        subCategory: "Hair Serum & Oil",
        image: hairImages[o.imgIdx],
        description: `High-potency botanical concentrate designed to stimulate follicles, reduce breakage, and coat strands with protective glossy layers.`,
        originalPrice: o.originalPrice,
        discountPercentage: o.discount,
        sizes: ["100ml"],
        benefits: ["Stimulates hair follicles for growth", "Prevents heat styling damage", "Tames flyaways and adds instant gloss"],
        ingredients: ["Onion Extract", "Rosemary Extract", "Sweet Almond Oil", "Biotin", "Argan Kernel Oil"]
      });
    });

    // ==========================================
    // 5. MAKEUP (13 Products)
    // ==========================================
    const makeupImages = [
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=600&q=80'
    ];
    
    const makeupItems = [
      { name: "Matte Power Longwear Lipstick", sub: "Lipstick", price: 599, discount: 10, imgIdx: 0 },
      { name: "Velvet Red Classic Lip Crayon", sub: "Lipstick", price: 499, discount: 15, imgIdx: 0 },
      { name: "High Shine Hydra Lip Gloss", sub: "Lipstick", price: 399, discount: 5, imgIdx: 2 },
      { name: "Dewy Glow Liquid Foundation", sub: "Foundation", price: 899, discount: 20, imgIdx: 2 },
      { name: "Matte Liquid Foundation SPF 15", sub: "Foundation", price: 899, discount: 15, imgIdx: 2 },
      { name: "Hydrating Nourishing BB Cream", sub: "Foundation", price: 449, discount: 10, imgIdx: 2 },
      { name: "Volume Max Carbon Black Mascara", sub: "Eye Makeup", price: 499, discount: 12, imgIdx: 1 },
      { name: "Waterproof Jet Black Gel Eyeliner", sub: "Eye Makeup", price: 349, discount: 8, imgIdx: 1 },
      { name: "Nude Glam 12-Color Eyeshadow Palette", sub: "Eye Makeup", price: 999, discount: 25, imgIdx: 0 },
      { name: "Velvet Glow Peach Blush Palette", sub: "Blush", price: 599, discount: 15, imgIdx: 0 },
      { name: "Stardust Baked Highlighter Powder", sub: "Highlighter", price: 499, discount: 10, imgIdx: 2 },
      { name: "Matte Finish Waterproof Compact Powder", sub: "Powder", price: 399, discount: 8, imgIdx: 2 },
      { name: "24H Hydrating Makeup Setting Spray", sub: "Setting Spray", price: 549, discount: 12, imgIdx: 1 }
    ];
    makeupItems.forEach(m => {
      addProduct({
        name: m.name,
        brand: "The Women Company",
        category: "Makeup",
        subCategory: m.sub,
        image: makeupImages[m.imgIdx],
        description: `Create stunning professional makeup looks with our long-lasting, vegan, and cruelty-free ${m.name}. Blendable and pigmented.`,
        originalPrice: m.price,
        discountPercentage: m.discount,
        colors: m.sub.includes("Lip") ? ["Ruby Red", "Dusty Pink", "Peach Nude"] : ["Fair", "Medium", "Tan"],
        benefits: ["Long-lasting up to 12 hours", "Cruelty-free & vegan", "Highly pigmented and lightweight"],
        ingredients: ["Organic Pigments", "Jojoba Oil", "Vitamin E", "Cocoa Butter"]
      });
    });

    // ==========================================
    // 6. FRAGRANCE (13 Products)
    // ==========================================
    const perfumeImages = [
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80'
    ];
    
    const perfumes = [
      { name: "Midnight Jasmine Eau de Parfum", sub: "Perfume", price: 1499, discount: 20, imgIdx: 0 },
      { name: "Velvet Rose & Musk Eau de Parfum", sub: "Perfume", price: 1599, discount: 25, imgIdx: 1 },
      { name: "Vanilla Dream Cozy Eau de Parfum", sub: "Perfume", price: 1399, discount: 15, imgIdx: 2 },
      { name: "Citrus Orchard Fresh Eau de Parfum", sub: "Perfume", price: 1499, discount: 10, imgIdx: 0 },
      { name: "Lavender Fields Soothing Body Mist", sub: "Body Mist", price: 599, discount: 15, imgIdx: 1 },
      { name: "Strawberry Kiss Sweet Body Mist", sub: "Body Mist", price: 549, discount: 12, imgIdx: 1 },
      { name: "Summer Peach Nectar Body Mist", sub: "Body Mist", price: 549, discount: 10, imgIdx: 1 },
      { name: "Royal Oudh Concentrated Roll-On Oil", sub: "Perfume Oil", price: 899, discount: 20, imgIdx: 2 },
      { name: "Mystic Sandalwood Perfume Elixir", sub: "Perfume Oil", price: 799, discount: 18, imgIdx: 0 },
      { name: "Golden Musk Essence Roll-On", sub: "Perfume Oil", price: 799, discount: 15, imgIdx: 2 },
      { name: "Wild Rose 24H Spray Deodorant", sub: "Deodorant", price: 299, discount: 5, imgIdx: 0 },
      { name: "Aloe Fresh Roll-On Sensitive Deodorant", sub: "Deodorant", price: 249, discount: 10, imgIdx: 1 },
      { name: "Active Charcoal Refreshing Roll-On", sub: "Deodorant", price: 279, discount: 8, imgIdx: 2 }
    ];
    perfumes.forEach(p => {
      addProduct({
        name: p.name,
        brand: "The Women Company",
        category: "Fragrance",
        subCategory: p.sub,
        image: perfumeImages[p.imgIdx],
        description: `Immerse in the luxury scent of ${p.name}. Crafted with premium essential oils to last all day long, providing an elegant and lingering aroma.`,
        originalPrice: p.price,
        discountPercentage: p.discount,
        sizes: p.sub === "Perfume" ? ["50ml", "100ml"] : ["150ml"],
        benefits: ["Long-lasting fragrance release", "Paraben-free and cruelty-free", "Made with rich, natural essential oil notes"]
      });
    });

    // ==========================================
    // 7. WELLNESS (13 Products)
    // ==========================================
    const wellnessImages = [
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80'
    ];
    
    const wellnessItems = [
      { name: "Hair & Skin Biotin Gummies (Pack of 30)", sub: "Supplements", price: 499, discount: 10, imgIdx: 0 },
      { name: "Women Daily Multi-Vitamin Capsules", sub: "Supplements", price: 599, discount: 15, imgIdx: 1 },
      { name: "Iron & Folic Acid Chewables", sub: "Supplements", price: 399, discount: 8, imgIdx: 1 },
      { name: "Marine Collagen Peptide Glow Powder", sub: "Supplements", price: 1499, discount: 20, imgIdx: 1 },
      { name: "Relaxing Lavender Epsom Bath Salts", sub: "Bath Salts", price: 449, discount: 12, imgIdx: 0 },
      { name: "Velvet Rose Petal Aromatherapy Bath Bomb", sub: "Bath Salts", price: 199, discount: 5, imgIdx: 1 },
      { name: "Detox Matcha & Tea Tree Foot Soak", sub: "Bath Salts", price: 399, discount: 10, imgIdx: 0 },
      { name: "Organic Chamomile Sleep & Wellness Tea", sub: "Herbal Tea", price: 299, discount: 10, imgIdx: 0 },
      { name: "Hibiscus Petal Skin Glow Tea", sub: "Herbal Tea", price: 329, discount: 15, imgIdx: 0 },
      { name: "Spearmint Balance Hormone Support Tea", sub: "Herbal Tea", price: 349, discount: 12, imgIdx: 0 },
      { name: "Peppermint Cool Essential Aromatherapy Oil", sub: "Essential Oil", price: 299, discount: 8, imgIdx: 1 },
      { name: "French Lavender Calming Essential Oil", sub: "Essential Oil", price: 349, discount: 10, imgIdx: 0 },
      { name: "Eucalyptus Refreshing Pure Essential Oil", sub: "Essential Oil", price: 299, discount: 5, imgIdx: 0 }
    ];
    wellnessItems.forEach(w => {
      addProduct({
        name: w.name,
        brand: "The Women Company",
        category: "Wellness",
        subCategory: w.sub,
        image: wellnessImages[w.imgIdx],
        description: `Enhance your health and daily self-care routine with our organic ${w.name}. Formulated to boost nutrition, relax the mind, and balance the body.`,
        originalPrice: w.price,
        discountPercentage: w.discount,
        benefits: ["Supports holistic women health", "100% Organic, vegan-friendly", "No artificial sweeteners or chemicals"]
      });
    });

    // ==========================================
    // 8. BEAUTY ACCESSORIES (13 Products)
    // ==========================================
    const accImages = [
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&w=600&q=80'
    ];
    
    const accItems = [
      { name: "Premium Rose Quartz Jade Roller & Gua Sha Set", sub: "Facial Tools", price: 799, discount: 15, imgIdx: 1 },
      { name: "Silicone Face Cleansing Brush", sub: "Facial Tools", price: 299, discount: 10, imgIdx: 1 },
      { name: "Blackhead & Blemish Extractor Set", sub: "Facial Tools", price: 199, discount: 5, imgIdx: 1 },
      { name: "Precision Dermaplaning Face Razors (Pack of 3)", sub: "Facial Tools", price: 249, discount: 8, imgIdx: 1 },
      { name: "Luxury Professional 10-Piece Makeup Brush Set", sub: "Makeup Brushes", price: 1299, discount: 25, imgIdx: 0 },
      { name: "Satin Smooth Foundation Blender Sponge", sub: "Makeup Brushes", price: 199, discount: 5, imgIdx: 1 },
      { name: "Kabuki Powder Buffing Brush", sub: "Makeup Brushes", price: 349, discount: 10, imgIdx: 0 },
      { name: "Organic Silk Sleep Eye Mask", sub: "Sleep Accessories", price: 399, discount: 10, imgIdx: 0 },
      { name: "100% Pure Mulberry Silk Pillowcase", sub: "Sleep Accessories", price: 1499, discount: 20, imgIdx: 0 },
      { name: "Premium Satin Hair Scrunchies (Pack of 5)", sub: "Sleep Accessories", price: 249, discount: 5, imgIdx: 0 },
      { name: "Luxury Waterproof Travel Makeup Bag", sub: "Storage & Organizers", price: 599, discount: 15, imgIdx: 0 },
      { name: "Aesthetic Cosmetic Brush Stand Holder", sub: "Storage & Organizers", price: 349, discount: 10, imgIdx: 1 },
      { name: "Acrylic 360-degree Rotating Makeup Organizer", sub: "Storage & Organizers", price: 999, discount: 18, imgIdx: 1 }
    ];
    accItems.forEach(a => {
      addProduct({
        name: a.name,
        brand: "The Women Company",
        category: "Beauty Accessories",
        subCategory: a.sub,
        image: accImages[a.imgIdx],
        description: `Upgrade your daily beauty ritual with our high-quality ${a.name}. Designed to maximize skin absorption, blend makeup flawlessly, and protect your skin and hair.`,
        originalPrice: a.price,
        discountPercentage: a.discount,
        benefits: ["Improves daily skincare efficiency", "High-durability luxury build", "Gentle on sensitive skin and hair cuticles"]
      });
    });

    // ==========================================
    // 9. NEW BRANDS & SPECIFIC SANITARY PADS
    // ==========================================
    const newProducts = [
      // Sanitary Pads
      {
        name: "Regular Organic Cotton Pads",
        brand: "The Women Company",
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',
        description: "Soft, breathable daily pads for regular flow. Made with 100% organic cotton top sheet to prevent rashes.",
        originalPrice: 249,
        discountPercentage: 10,
        sizes: ["Regular"],
        packSizes: ["10 pads"],
        skinTypes: ["Sensitive", "All Skin Types"]
      },
      {
        name: "XL Breathable Cotton Pads",
        brand: "The Women Company",
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',
        description: "Extra-long cotton pads providing complete coverage and superior absorption for active days.",
        originalPrice: 299,
        discountPercentage: 15,
        sizes: ["XL"],
        packSizes: ["12 pads"],
        skinTypes: ["Sensitive", "All Skin Types"]
      },
      {
        name: "XXL Heavy Flow Protection Pads",
        brand: "Carmesi",
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: 'https://images.unsplash.com/photo-1563132337-f159f484226c?auto=format&fit=crop&w=600&q=80',
        description: "XXL sanitary pads with wide back and leak lock technology designed for heavy flow protection.",
        originalPrice: 349,
        discountPercentage: 20,
        sizes: ["XXL"],
        packSizes: ["14 pads"],
        skinTypes: ["All Skin Types"]
      },
      {
        name: "Overnight Comfort Secure Pads",
        brand: "The Women Company",
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',
        description: "Wide back, highly absorbent pads designed specifically to give you 360-degree leak protection overnight.",
        originalPrice: 399,
        discountPercentage: 12,
        sizes: ["Overnight"],
        packSizes: ["10 pads"],
        skinTypes: ["Sensitive", "All Skin Types"]
      },
      {
        name: "Fresh Daily Panty Liners",
        brand: "Nua",
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
        description: "Ultra-thin, soft, and breathable daily panty liners to keep you dry and fresh between periods.",
        originalPrice: 199,
        discountPercentage: 5,
        sizes: ["Regular"],
        packSizes: ["25 liners"],
        skinTypes: ["All Skin Types"]
      },
      {
        name: "100% Certified Organic Pads",
        brand: "Sirona",
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',
        description: "Eco-friendly, biodegradable, chlorine-free, and chemical-free pads made of organic bamboo fibers.",
        originalPrice: 329,
        discountPercentage: 10,
        sizes: ["Large"],
        packSizes: ["10 pads"],
        skinTypes: ["Sensitive", "All Skin Types"]
      },
      {
        name: "Maternity Postpartum Recovery Pads",
        brand: "The Women Company",
        category: "Feminine Hygiene",
        subCategory: "Sanitary Pads",
        image: 'https://images.unsplash.com/photo-1552046122-03184de85e08?auto=format&fit=crop&w=600&q=80',
        description: "Super absorbent, thick recovery pads designed for heavy postpartum flow and tender skin postpartum.",
        originalPrice: 499,
        discountPercentage: 15,
        sizes: ["Maternity"],
        packSizes: ["8 pads"],
        skinTypes: ["Sensitive", "All Skin Types"]
      },

      // Dove Products
      {
        name: "Dove Intense Damage Therapy Shampoo",
        brand: "Dove",
        category: "Hair Care",
        subCategory: "Shampoo",
        image: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80',
        description: "Nourishing shampoo that restores strength and health of dry, damaged hair from deep within.",
        originalPrice: 399,
        discountPercentage: 10,
        sizes: ["250ml", "400ml"],
        hairTypes: ["Dry", "Damaged", "Normal"]
      },
      {
        name: "Dove Deeply Nourishing Body Wash",
        brand: "Dove",
        category: "Body Care",
        subCategory: "Body Wash",
        image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80',
        description: "Rich, creamy body wash that deeply cleanses while nourishing skin, leaving it soft and smooth.",
        originalPrice: 349,
        discountPercentage: 15,
        sizes: ["250ml", "500ml"],
        skinTypes: ["Dry", "Normal"]
      },

      // Nivea Products
      {
        name: "Nivea Nourishing Body Milk Lotion",
        brand: "Nivea",
        category: "Body Care",
        subCategory: "Body Lotion",
        image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80',
        description: "Enriched with Deep Moisture Serum and Almond Oil to intensely moisturize dry and sensitive skin.",
        originalPrice: 449,
        discountPercentage: 20,
        sizes: ["200ml", "400ml"],
        skinTypes: ["Dry", "Sensitive"]
      },
      {
        name: "Nivea Sun Protect & Moisture SPF 50",
        brand: "Nivea",
        category: "Skincare",
        subCategory: "Sunscreen",
        image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80',
        description: "UVA/UVB broad spectrum protection sunscreen that moisturizes while shielding skin from sunburn.",
        originalPrice: 599,
        discountPercentage: 15,
        sizes: ["75ml"],
        skinTypes: ["All Skin Types"]
      },

      // Mamaearth Products
      {
        name: "Mamaearth Onion Hair Fall Control Oil",
        brand: "Mamaearth",
        category: "Hair Care",
        subCategory: "Hair Serum & Oil",
        image: 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=600&q=80',
        description: "Onion oil booster with Redensyl to reduce hair fall, promote hair growth, and nourish roots.",
        originalPrice: 429,
        discountPercentage: 12,
        sizes: ["150ml"],
        hairTypes: ["Dry", "Normal", "Damaged", "Oily"]
      },
      {
        name: "Mamaearth Tea Tree Face Wash for Oily Skin",
        brand: "Mamaearth",
        category: "Skincare",
        subCategory: "Face Wash",
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
        description: "Gentle gel-based face wash with Tea Tree and Neem to control oil production and treat acne.",
        originalPrice: 299,
        discountPercentage: 8,
        sizes: ["100ml"],
        skinTypes: ["Oily", "Acne-Prone", "Combination"]
      }
    ];

    newProducts.forEach(p => addProduct(p));

    console.log(`Generated ${productsList.length} products to insert.`);
    
    // Insert into DB
    await Product.insertMany(productsList);
    console.log('Successfully seeded 104 premium beauty and wellness products into the database!');

  } catch (error) {
    console.error(`Seeding Error: ${error.message}`);
  }
};

module.exports = seedData;
