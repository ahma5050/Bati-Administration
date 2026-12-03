import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAiQ_22STm0jzNthVbuHW85yx6S9skldhc",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "file-managment-system-1e7a2.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "file-managment-system-1e7a2",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "file-managment-system-1e7a2.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "913990005786",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:913990005786:web:3d732699c09503bacf4da3",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-1P2V67N3S7"
};

// Initialize Firebase cleanly (Analytics guarded for headless/offline/ad-blocked environments)
export const app = initializeApp(firebaseConfig);
export let analytics = null;
isSupported()
  .then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  })
  .catch(() => {
    analytics = null;
  });