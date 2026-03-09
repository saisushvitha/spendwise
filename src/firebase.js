// Import the functions you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyADsK4oY7z-RR3Cy6Y7WaWXZRhl3SP9vZ8",
  authDomain: "spendwise-f3e4a.firebaseapp.com",
  projectId: "spendwise-f3e4a",
  storageBucket: "spendwise-f3e4a.firebasestorage.app",
  messagingSenderId: "1038940843903",
  appId: "1:1038940843903:web:8276fc72790837a4a9344a",
  measurementId: "G-GRSLQ5WYE7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const db = getFirestore(app);
const auth = getAuth(app);

// Export services
export { db, auth };