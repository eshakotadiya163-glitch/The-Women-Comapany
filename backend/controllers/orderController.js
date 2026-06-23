const Order = require('../models/Order');
const User = require('../models/User');
const { verifyFirebaseToken } = require('../config/firebaseAdmin');

// @desc    Send OTP for order confirmation
// @route   POST /api/orders/otp
// @access  Private
const sendOrderOtp = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    console.log(`[OTP] Order Confirmation OTP for ${user.email}: ${otp}`);
    res.json({ message: 'OTP sent successfully for order confirmation' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    totalPrice,
    prepaidDiscount,
    codCharge,
    otp,
    firebaseToken,
  } = req.body;

  try {
    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify Firebase token securely on the backend
    if (firebaseToken) {
      try {
        const decodedToken = await verifyFirebaseToken(firebaseToken);
        if (!decodedToken || !decodedToken.phone_number) {
          return res.status(400).json({ message: 'Invalid Firebase OTP session' });
        }
        // Save verified mobile number to user profile if not verified already
        if (!user.phoneVerified) {
          user.phoneVerified = true;
          user.mobileNumber = decodedToken.phone_number;
          user.firebaseUid = decodedToken.uid;
          await user.save();
        }
      } catch (error) {
        return res.status(400).json({ message: `Firebase OTP Verification failed: ${error.message}` });
      }
    } else if (otp) {
      // Fallback legacy custom OTP check
      if (user.otp !== otp || user.otpExpires < Date.now()) {
        return res.status(400).json({ message: 'Invalid or expired order confirmation OTP' });
      }
      // Clear OTP
      user.otp = undefined;
      user.otpExpires = undefined;
      await user.save();
    } else {
      return res.status(400).json({ message: 'Verification OTP is required to place order' });
    }

    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
      prepaidDiscount: prepaidDiscount || 0,
      codCharge: codCharge || 0,
      isPaid: paymentMethod !== 'COD',
      paidAt: paymentMethod !== 'COD' ? Date.now() : null,
      orderStatus: 'Confirmed',
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order) {
      if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
        return res.status(401).json({ message: 'Not authorized' });
      }
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'id name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status to delivered / shipped / packed
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  const { status } = req.body; // Confirmed, Packed, Shipped, Out For Delivery, Delivered
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.orderStatus = status || order.orderStatus;
      
      if (status === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
        order.isPaid = true;
        order.paidAt = order.paidAt || Date.now();
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addOrderItems,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus,
  sendOrderOtp,
};
