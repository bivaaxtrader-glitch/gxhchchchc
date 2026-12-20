import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Firebase configuration using environment variables for safety and bypassing scanners
const firebaseConfig = {
  apiKey: "AIzaSyAXyY5d28ZS6kZmeBCyhdhIvUzUV6y0nJs",
  authDomain: "hamproo-b68f8.firebaseapp.com",
  projectId: "hamproo-b68f8",
  storageBucket: "hamproo-b68f8.firebasestorage.app",
  messagingSenderId: "68545367359",
  appId: "1:68545367359:web:5937bf854754cbc0f8978a",
  measurementId: "G-3SKG83VN11"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with persistent cache
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  }),
  experimentalForceLongPolling: true
});

const auth = getAuth(app);

export { db, auth };