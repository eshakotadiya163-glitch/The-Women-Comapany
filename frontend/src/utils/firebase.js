import { initializeApp } from "firebase/app";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);


// ===============================
// Clear Recaptcha
// ===============================
export const clearRecaptcha = (containerId = "recaptcha-container") => {
  // 1. Clear the Firebase RecaptchaVerifier instance if it exists
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (error) {
      console.log("Recaptcha clear error (ignored, container will be reset):", error);
    }
    window.recaptchaVerifier = null;
  }

  // 2. Replace the old container DOM node entirely
  const oldContainer = document.getElementById(containerId);
  if (oldContainer && oldContainer.parentNode) {
    const freshContainer = document.createElement("div");
    freshContainer.id = containerId;
    oldContainer.parentNode.replaceChild(freshContainer, oldContainer);
  }
};

// ===============================
// Send OTP
// ===============================
export const sendOtpToPhone = async (
  phoneNumber,
  containerId = "recaptcha-container"
) => {
  try {
    // 1. Call clearRecaptcha FIRST, every single time
    clearRecaptcha(containerId);

    // 2. Create window.recaptchaVerifier
    window.recaptchaVerifier = new RecaptchaVerifier(
      auth,
      containerId,
      {
        size: "invisible",
        callback: (response) => {
          console.log("Captcha solved", response);
        },
        "expired-callback": () => {
          console.log("Captcha expired");
          clearRecaptcha(containerId);
        },
      }
    );

    // 3. Render and await
    await window.recaptchaVerifier.render();

    // 4. signInWithPhoneNumber
    console.log("[Firebase] Requesting OTP...");
    const confirmationResult = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      window.recaptchaVerifier
    );

    console.log("OTP sent successfully");
    return confirmationResult;

  } catch (error) {
    console.log("Firebase OTP Error:", error.code, error.message);
    clearRecaptcha(containerId);
    throw error;
  }
};