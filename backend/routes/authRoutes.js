const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/authController');
const { protect, admin } = require('../middleware/auth');

router.route('/').post(registerUser).get(protect, admin, getUsers);
router.post('/login', authUser);
router.post('/forgot-password', forgotPassword);
router.post('/register-init', registerInit);
router.post('/register-verify', registerVerify);
router.post('/login-init', loginInit);
router.post('/login-verify', loginVerify);
router.post('/resend-otp', resendOtp);
router.post('/verify-phone', verifyPhone);
router.post('/firebase-login', firebaseLogin);

router
  .route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

module.exports = router;
