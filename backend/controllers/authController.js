const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { verifyFirebaseToken } = require('../config/firebaseAdmin');

// @desc    Auth user & get token (Direct bypass for Admin/Seeders)
// @route   POST /api/users/login
// @access  Public
const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { name: email }
      ]
    });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        phone: user.phone,
        address: user.address,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register a new user (Direct - bypass OTP)
// @route   POST /api/users
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, isAdmin, phone } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      isAdmin: isAdmin || false,
      phone,
      isVerified: true, // Bypass for seeders
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        phone: user.phone,
        address: user.address,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register a new user (Init - sends OTP)
// @route   POST /api/users/register-init
// @access  Public
const registerInit = async (req, res) => {
  const { name, email, password, phone } = req.body;

  try {
    // Check if user already exists with this email
    const userExists = await User.findOne({ email });
    if (userExists && userExists.isVerified) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check if phone number already registered
    if (phone) {
      const phoneExists = await User.findOne({ mobileNumber: phone });
      if (phoneExists && phoneExists.isVerified) {
        return res.status(400).json({ message: 'This mobile number is already registered' });
      }
    }

    // Pre-registration validation passed
    // Firebase will handle OTP sending on the frontend
    res.status(200).json({ 
      message: 'Validation passed. Please verify your phone number via Firebase OTP.',
      canProceed: true 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Registration OTP
// @route   POST /api/users/register-verify
// @access  Public
const registerVerify = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: 'User is already verified' });
    }

    if (user.otp === otp && user.otpExpires > Date.now()) {
      user.isVerified = true;
      user.otp = undefined;
      user.otpExpires = undefined;
      const verifiedUser = await user.save();

      res.status(201).json({
        _id: verifiedUser._id,
        name: verifiedUser.name,
        email: verifiedUser.email,
        isAdmin: verifiedUser.isAdmin,
        phone: verifiedUser.phone,
        address: verifiedUser.address,
        token: generateToken(verifiedUser._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid or expired OTP' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token (Init - sends OTP)
// @route   POST /api/users/login-init
// @access  Public
const loginInit = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      if (!user.isVerified) {
        // Trigger verification send
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpires = Date.now() + 10 * 60 * 1000;
        await user.save();
        console.log(`[OTP] Registration verification OTP for unverified user ${email}: ${otp}`);
        return res.status(200).json({
          requiresVerification: true,
          message: 'Account is not verified yet. Verification OTP sent.',
        });
      }

      // If user is admin, bypass OTP for ease of admin/system testing
      if (user.isAdmin) {
        return res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          isAdmin: user.isAdmin,
          phone: user.phone,
          address: user.address,
          token: generateToken(user._id),
        });
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      user.otpExpires = Date.now() + 10 * 60 * 1000;
      await user.save();

      console.log(`[OTP] Login OTP for ${email}: ${otp}`);
      res.json({
        requiresOtp: true,
        message: 'OTP sent for login verification',
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Login OTP
// @route   POST /api/users/login-verify
// @access  Public
const loginVerify = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.otp === otp && user.otpExpires > Date.now()) {
      user.otp = undefined;
      user.otpExpires = undefined;
      const loggedUser = await user.save();

      res.json({
        _id: loggedUser._id,
        name: loggedUser.name,
        email: loggedUser.email,
        isAdmin: loggedUser.isAdmin,
        phone: loggedUser.phone,
        address: loggedUser.address,
        token: generateToken(loggedUser._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid or expired OTP' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Resend OTP code
// @route   POST /api/users/resend-otp
// @access  Public
const resendOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    console.log(`[OTP] Resent OTP for ${email}: ${otp}`);
    res.json({ message: 'New OTP sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        phone: user.phone,
        address: user.address,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.password) {
        user.password = req.body.password;
      }
      if (req.body.phone !== undefined) {
        user.phone = req.body.phone;
      }
      if (req.body.address !== undefined) {
        user.address = req.body.address;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        isAdmin: updatedUser.isAdmin,
        phone: updatedUser.phone,
        address: updatedUser.address,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Firebase ID token and register or update user verification status
// @route   POST /api/users/verify-phone
// @access  Public
const verifyPhone = async (req, res) => {
  const { idToken, name, email, password } = req.body;

  if (!idToken) {
    return res.status(400).json({ message: 'Firebase ID token is required' });
  }

  try {
    // Verify ID token
    const decodedToken = await verifyFirebaseToken(idToken);
    const { uid, phone_number } = decodedToken;

    if (!phone_number) {
      return res.status(400).json({ message: 'Firebase verification does not contain a phone number' });
    }

    // Normalized phone format
    const mobileNumber = phone_number;

    // Check if registering
    if (name && email && password) {
      // Check if user already exists with this email or phone
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      const phoneExists = await User.findOne({ mobileNumber });
      if (phoneExists) {
        return res.status(400).json({ message: 'User with this mobile number already exists' });
      }

      // Create new user
      const user = await User.create({
        name,
        email,
        password,
        mobileNumber,
        firebaseUid: uid,
        phoneVerified: true,
        isVerified: true,
      });

      if (user) {
        // Sync user credentials to Firebase Auth if initialized
        const { isInitialized, admin } = require('../config/firebaseAdmin');
        if (isInitialized) {
          try {
            await admin.auth().updateUser(uid, {
              email: email,
              password: password,
              displayName: name,
            });
          } catch (fbErr) {
            console.error('Firebase Auth sync error on registration:', fbErr);
          }
        }

        return res.status(201).json({
          _id: user._id,
          name: user.name,
          email: user.email,
          isAdmin: user.isAdmin,
          phone: user.phone || mobileNumber,
          mobileNumber: user.mobileNumber,
          phoneVerified: user.phoneVerified,
          isVerified: user.isVerified,
          token: generateToken(user._id),
        });
      } else {
        return res.status(400).json({ message: 'Invalid user data' });
      }
    } else {
      // Just verifying phone for an existing user or guest/checkout
      let user;
      
      // If req.user exists, use logged in user
      if (req.user && req.user._id) {
        user = await User.findById(req.user._id);
      } else {
        user = await User.findOne({ mobileNumber });
      }

      if (user) {
        user.phoneVerified = true;
        user.mobileNumber = mobileNumber;
        user.firebaseUid = uid;
        user.lastOtpVerification = new Date();
        user.isVerified = true;
        await user.save();

        return res.json({
          success: true,
          message: 'Phone verified successfully',
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            phone: user.phone || mobileNumber,
            mobileNumber: user.mobileNumber,
            phoneVerified: user.phoneVerified,
            isVerified: user.isVerified,
            token: generateToken(user._id),
          }
        });
      } else {
        // Phone verified but user profile not created yet, return status to frontend
        return res.json({
          success: true,
          message: 'Phone number verified. No matching account found.',
          mobileNumber,
          firebaseUid: uid
        });
      }
    }
  } catch (error) {
    console.error('Firebase verifyPhone Error:', error);
    res.status(500).json({ message: error.message || 'OTP Verification failed' });
  }
};

// @desc    Authenticate/Login user after Firebase verification
// @route   POST /api/users/firebase-login
// @access  Public
const firebaseLogin = async (req, res) => {
  const { idToken, phone: reqPhone } = req.body;

  if (!idToken) {
    return res.status(400).json({ message: 'Firebase ID token is required' });
  }

  try {
    const decodedToken = await verifyFirebaseToken(idToken);
    const { uid } = decodedToken;
    
    // Check if the token has phone_number or email
    const phone_number = decodedToken.phone_number || reqPhone || null;
    const email = decodedToken.email || null;
    const name = decodedToken.name || null;

    if (!phone_number && !email) {
      return res.status(400).json({ message: 'Neither phone number nor email could be determined from token.' });
    }

    let user;

    // 1. Try to find user by mobileNumber or phone if phone_number is present
    if (phone_number) {
      user = await User.findOne({ mobileNumber: phone_number });
      if (!user) {
        user = await User.findOne({ phone: phone_number });
        if (user) {
          user.mobileNumber = phone_number;
        }
      }
    }

    // 2. If not found by phone, or if this is an email token, try to find by email
    if (!user && email) {
      user = await User.findOne({ email: email.toLowerCase() });
    }

    if (user) {
      // Existing user — update verification status
      user.isVerified = true;
      if (phone_number) {
        user.phoneVerified = true;
        user.mobileNumber = phone_number;
        user.phone = phone_number;
      }
      user.firebaseUid = uid;
      user.lastOtpVerification = new Date();
      await user.save();

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        phone: user.phone || phone_number,
        mobileNumber: user.mobileNumber,
        phoneVerified: user.phoneVerified,
        isVerified: user.isVerified,
        token: generateToken(user._id),
      });
    } else {
      // Auto-create new user from Firebase-verified phone number or email
      const newUserEmail = email || `${phone_number.replace('+', '')}@phone.thewomencompany.in`;
      const newUserName = name || (phone_number ? `User ${phone_number.slice(-4)}` : email.split('@')[0]);

      const newUser = await User.create({
        name: newUserName,
        email: newUserEmail,
        password: `firebase_${uid}_${Date.now()}`,
        mobileNumber: phone_number || undefined,
        phone: phone_number || undefined,
        firebaseUid: uid,
        phoneVerified: !!phone_number,
        isVerified: true,
      });

      res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        isAdmin: newUser.isAdmin,
        phone: phone_number || null,
        mobileNumber: phone_number || null,
        phoneVerified: newUser.phoneVerified,
        isVerified: true,
        isNewUser: true,
        token: generateToken(newUser._id),
      });
    }
  } catch (error) {
    console.error('Firebase firebaseLogin Error:', error);
    res.status(500).json({ message: error.message || 'Login failed' });
  }
};

// @desc    Verify email and ensure user exists in Firebase Auth for password reset
// @route   POST /api/users/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email address' });
    }

    // Ensure the user exists in Firebase Auth so sendPasswordResetEmail works
    const { isInitialized, admin } = require('../config/firebaseAdmin');
    if (isInitialized) {
      try {
        await admin.auth().getUserByEmail(email);
      } catch (error) {
        if (error.code === 'auth/user-not-found') {
          // Create user in Firebase Auth so they can reset password
          await admin.auth().createUser({
            uid: user.firebaseUid || undefined,
            email: email,
            displayName: user.name,
            phoneNumber: user.mobileNumber || undefined,
          });
        } else {
          throw error;
        }
      }
    }

    res.json({ success: true, message: 'Ready for password reset' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: error.message || 'Error processing forgot password request' });
  }
};

module.exports = {
  authUser,
  registerUser,
  registerInit,
  registerVerify,
  loginInit,
  loginVerify,
  resendOtp,
  getUserProfile,
  updateUserProfile,
  getUsers,
  verifyPhone,
  firebaseLogin,
  forgotPassword,
};
