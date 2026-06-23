const Product = require('../models/Product');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { hairType, skinType, category, brand, search } = req.query;
    
    // Build query object
    let query = {};

    // 1. Search Query (matches name, description, brand, or category)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { subCategory: { $regex: search, $options: 'i' } }
      ];
    }

    // 2. Category Filter
    if (category && category !== 'All') {
      if (category === 'Sanitary Pads') {
        query.subCategory = 'Sanitary Pads';
      } else {
        query.category = category;
      }
    }

    // 3. Brand Filter
    if (brand && brand !== 'All') {
      query.brand = brand;
    }

    // 4. Hair Type Filter
    // Checks both 'hairCompatibility' and 'hairTypes' arrays
    if (hairType && hairType !== 'All') {
      // Clean string (e.g., "Dry Hair" -> "Dry")
      const cleanSearchStr = hairType.replace(/\s*[Hh]air\s*$/, '').trim();
      const regexPattern = new RegExp(`^${cleanSearchStr}$|all`, 'i');
      query.$or = query.$or || [];
      query.$or.push({ hairCompatibility: { $regex: regexPattern } });
      query.$or.push({ hairTypes: { $regex: regexPattern } });
      
      // If we already had a search $or, we need an $and.
      if (search) {
         // Restructure: $and: [ { $or: searchOr }, { $or: hairOr } ]
         const searchOr = [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { brand: { $regex: search, $options: 'i' } },
            { subCategory: { $regex: search, $options: 'i' } }
         ];
         query.$and = [{ $or: searchOr }, { $or: [{ hairCompatibility: { $regex: regexPattern } }, { hairTypes: { $regex: regexPattern } }] }];
         delete query.$or;
      } else {
         query.$or = [{ hairCompatibility: { $regex: regexPattern } }, { hairTypes: { $regex: regexPattern } }];
      }
    }

    // 5. Skin Type Filter
    if (skinType && skinType !== 'All') {
      const cleanSearchStr = skinType.replace(/\s*[Ss]kin\s*$/, '').trim();
      const regexPattern = new RegExp(`^${cleanSearchStr}$|^all skin types$|^all$`, 'i');
      
      const skinOr = [{ skinCompatibility: { $regex: regexPattern } }, { skinTypes: { $regex: regexPattern } }];
      
      if (query.$and) {
        query.$and.push({ $or: skinOr });
      } else if (query.$or && search) {
         // this would only happen if hairType wasn't set, but search was.
         const searchOr = query.$or;
         query.$and = [{ $or: searchOr }, { $or: skinOr }];
         delete query.$or;
      } else if (query.$or && !search) {
         // this happens if hairType is set, but search isn't
         const hairOr = query.$or;
         query.$and = [{ $or: hairOr }, { $or: skinOr }];
         delete query.$or;
      } else {
         query.$or = skinOr;
      }
    }

    // Pagination and Limit handling
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 0; // 0 means no limit unless specified
    const skip = limit > 0 ? limit * (page - 1) : 0;

    // Field selection to optimize payload for Shop listing
    const selectFields = 'name image price discountPercentage category brand rating numReviews countInStock hairCompatibility skinCompatibility hairTypes skinTypes subCategory';

    let productQuery = Product.find(query).select(selectFields).lean();
    
    if (limit > 0) {
      productQuery = productQuery.limit(limit).skip(skip);
    }

    const products = await productQuery;
    
    // Support paginated response if limit was requested
    if (limit > 0) {
      const total = await Product.countDocuments(query);
      return res.json({
        products,
        page,
        pages: Math.ceil(total / limit),
        total
      });
    }

    // Default response (array) for backward compatibility
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.deleteOne({ _id: req.params.id });
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const productData = {
      name: req.body.name || 'Sample Name',
      price: req.body.price || 0,
      originalPrice: req.body.originalPrice || 0,
      discountPercentage: req.body.discountPercentage || 0,
      user: req.user._id,
      image: req.body.image || '/uploads/sample.jpg',
      brand: req.body.brand || 'Sample Brand',
      category: req.body.category || 'Sample Category',
      subCategory: req.body.subCategory || '',
      countInStock: req.body.countInStock || 0,
      description: req.body.description || 'Sample Description',
      images: req.body.images || [],
      sizes: req.body.sizes || [],
      colors: req.body.colors || [],
      fragrances: req.body.fragrances || [],
      packSizes: req.body.packSizes || [],
      specifications: req.body.specifications || [],
      variants: req.body.variants || [],
      skinTypes: req.body.skinTypes || [],
      hairTypes: req.body.hairTypes || [],
      skinCompatibility: req.body.skinCompatibility || [],
      hairCompatibility: req.body.hairCompatibility || [],
    };

    const product = new Product(productData);
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = req.body.name || product.name;
      product.price = req.body.price !== undefined ? req.body.price : product.price;
      product.originalPrice = req.body.originalPrice !== undefined ? req.body.originalPrice : product.originalPrice;
      product.discountPercentage = req.body.discountPercentage !== undefined ? req.body.discountPercentage : product.discountPercentage;
      product.description = req.body.description || product.description;
      product.image = req.body.image || product.image;
      product.brand = req.body.brand || product.brand;
      product.category = req.body.category || product.category;
      product.subCategory = req.body.subCategory || product.subCategory;
      product.countInStock = req.body.countInStock !== undefined ? req.body.countInStock : product.countInStock;
      
      if (req.body.images) product.images = req.body.images;
      if (req.body.sizes) product.sizes = req.body.sizes;
      if (req.body.colors) product.colors = req.body.colors;
      if (req.body.fragrances) product.fragrances = req.body.fragrances;
      if (req.body.packSizes) product.packSizes = req.body.packSizes;
      if (req.body.specifications) product.specifications = req.body.specifications;
      if (req.body.variants) product.variants = req.body.variants;
      if (req.body.skinTypes) product.skinTypes = req.body.skinTypes;
      if (req.body.hairTypes) product.hairTypes = req.body.hairTypes;
      if (req.body.skinCompatibility) product.skinCompatibility = req.body.skinCompatibility;
      if (req.body.hairCompatibility) product.hairCompatibility = req.body.hairCompatibility;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk insert products
// @route   POST /api/products/bulk
// @access  Private/Admin
const bulkInsertProducts = async (req, res) => {
  try {
    const products = req.body;
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: 'Please provide a non-empty array of products' });
    }

    const productsWithUser = products.map((product) => ({
      ...product,
      user: req.user._id,
    }));

    const createdProducts = await Product.insertMany(productsWithUser);
    res.status(201).json({
      message: `${createdProducts.length} products inserted successfully`,
      products: createdProducts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res) => {
  const { rating, comment } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        return res.status(400).json({ message: 'Product already reviewed' });
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      product.reviews.push(review);
      product.numReviews = product.reviews.length;
      product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

      await product.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
  bulkInsertProducts,
  createProductReview,
};
