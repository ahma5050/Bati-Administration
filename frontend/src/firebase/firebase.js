// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAiQ_22STm0jzNthVbuHW85yx6S9skldhc",
  authDomain: "file-managment-system-1e7a2.firebaseapp.com",
  projectId: "file-managment-system-1e7a2",
  storageBucket: "file-managment-system-1e7a2.firebasestorage.app",
  messagingSenderId: "913990005786",
  appId: "1:913990005786:web:3d732699c09503bacf4da3",
  measurementId: "G-1P2V67N3S7"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);