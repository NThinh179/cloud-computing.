// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCMs4oOA9RKVDZPwwyKfxkpLcP29pvRhTc",
  authDomain: "doandientoan123.firebaseapp.com",
  projectId: "doandientoan123",
  storageBucket: "doandientoan123.firebasestorage.app",
  messagingSenderId: "203451304833",
  appId: "1:203451304833:web:fbb49ef226ba5dffdb3680"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);