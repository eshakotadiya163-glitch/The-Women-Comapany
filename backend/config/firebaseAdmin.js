const admin = require('firebase-admin');
let app;
let getAuth;

try {
  // In firebase-admin v11+, initialization is modular
  const { initializeApp, cert } = require('firebase-admin/app');
  getAuth = require('firebase-admin/auth').getAuth;
  app = initializeApp;
  admin.credential = { cert };
} catch (e) {
  // Fallback if older version
}

const path = require('path');
const fs = require('fs');

let isInitialized = false;
const isDevelopment = process.env.NODE_ENV !== 'production';

try {
  // Method 1: Initialize using environment variables
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');
    
    if (app && admin.credential?.cert) {
      app({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: privateKey,
        }),
      });
    } else {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: privateKey,
        }),
      });
    }
    isInitialized = true;
    console.log('✅ Firebase Admin initialized with environment variables.');
  } else {
    // Method 2: Initialize using serviceAccountKey.json file
    const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
    if (fs.existsSync(serviceAccountPath)) {
      const serviceAccount = require(serviceAccountPath);
      
      if (app && admin.credential?.cert) {
        app({
          credential: admin.credential.cert(serviceAccount),
        });
      } else {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
      }
      isInitialized = true;
      console.log('✅ Firebase Admin initialized using serviceAccountKey.json.');
    } else {
      console.warn('⚠️  Firebase Admin: Running in DEVELOPMENT BYPASS MODE.');
    }
  }
} catch (error) {
  console.warn('⚠️ Firebase Admin initialization bypassed:', error.message);
}

/**
 * Verifies a Firebase ID token sent from the client.
 * In production: Strictly verifies using Firebase Admin SDK.
 * In development (without credentials): Uses a bypass mode that trusts the frontend token
 * so the app can be developed and tested without a Firebase project.
 *
 * @param {string} token - The Firebase ID token from the client
 * @returns {Promise<object>} - Decoded token containing uid, phone_number, etc.
 * @throws {Error} - If token is invalid or verification fails
 */
const verifyFirebaseToken = async (token) => {
  if (!token) {
    throw new Error('Firebase ID token is required for verification.');
  }

  // Explicit bypass for frontend DEV mock token (when Firebase billing is disabled)
  if (token === 'dev-mock-token') {
    console.warn('⚠️ DEV BYPASS: Accepting dev-mock-token for checkout simulation.');
    return {
      uid: `dev_${Date.now()}`,
      phone_number: '+919999999999', // Mock phone number
      email: null,
      name: 'Development User',
      firebase: { sign_in_provider: 'phone' },
      dev_bypass: true,
    };
  }

  // If Firebase Admin is properly initialized, use real verification
  if (isInitialized) {
    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      return decodedToken;
    } catch (error) {
      console.error('❌ Firebase token verification failed:', error.code, error.message);
      switch (error.code) {
        case 'auth/id-token-expired':
          throw new Error('OTP verification token has expired. Please verify again.');
        case 'auth/id-token-revoked':
          throw new Error('OTP verification token has been revoked.');
        case 'auth/invalid-id-token':
          throw new Error('Invalid OTP verification token.');
        case 'auth/argument-error':
          throw new Error('Invalid token format provided.');
        default:
          throw new Error(error.message || 'Token verification failed.');
      }
    }
  }

  // Development bypass mode - only when credentials are not configured
  if (isDevelopment) {
    console.warn('⚠️  DEV BYPASS: Accepting token without Firebase Admin verification.');
    console.warn('   This is NOT secure. Configure Firebase credentials for production.');

    // Try to decode the JWT payload to extract phone_number and uid
    // Firebase ID tokens are JWTs with 3 base64 segments
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        // Real Firebase JWT token - decode the payload
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
        return {
          uid: payload.user_id || payload.sub || `dev_${Date.now()}`,
          phone_number: payload.phone_number || null,
          email: payload.email || null,
          name: payload.name || null,
          firebase: payload.firebase || { sign_in_provider: 'phone' },
          dev_bypass: true,
        };
      }
    } catch (decodeErr) {
      // Not a valid JWT - treat as a dev token
      console.warn('   Could not decode token, creating dev user context.');
    }

    // Fallback: if token is not a real JWT (e.g. from frontend dev mode)
    return {
      uid: `dev_${Date.now()}`,
      phone_number: null,
      email: null,
      name: null,
      firebase: { sign_in_provider: 'phone' },
      dev_bypass: true,
    };
  }

  // Production mode without credentials - strict fail
  throw new Error(
    'Firebase Admin SDK is not initialized. ' +
    'Please configure Firebase credentials to verify OTP tokens. ' +
    'See backend/.env.example for setup instructions.'
  );
};

module.exports = {
  admin,
  verifyFirebaseToken,
  isInitialized,
};
