// Firebase configuration
// IMPORTANT: Replace these values with your own Firebase project config
// Go to Firebase Console → Project Settings → Web App → SDK Config

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyAH7TqE0nsdjtgcsemsiUIt-0ISG2R8O9M",
  authDomain: "smarthelmet-564f6.firebaseapp.com",
  databaseURL: "https://smarthelmet-564f6-default-rtdb.firebaseio.com/",
  projectId: "smarthelmet-564f6",
  storageBucket: "smarthelmet-564f6.firebasestorage.app",
  messagingSenderId: "491284708750",
  appId: "1:491284708750:web:3c1d6156ea777972c9f8df",
  measurementId: "G-P2MHYWRS5K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const databaseURL = (firebaseConfig.databaseURL || '').trim();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = databaseURL ? getDatabase(app, databaseURL) : getDatabase(app);

export default app;
