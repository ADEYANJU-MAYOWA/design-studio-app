// src/firebase.js
// Firebase project setup — all on the FREE "Spark" plan.
// 1. Go to https://console.firebase.google.com -> Create project
// 2. Add a Web App, copy the config values into a .env file (see .env.example)
// 3. Enable Authentication -> Sign-in method -> Email/Password
// 4. Enable Firestore Database -> Start in production mode
// 5. Paste these Firestore rules (Firestore -> Rules):
//
//    rules_version = '2';
//    service cloud.firestore {
//      match /databases/{database}/documents {
//        match /users/{userId} {
//          allow read, write: if request.auth != null && request.auth.uid == userId;
//        }
//        match /designs/{designId} {
//          allow read, write: if request.auth != null;
//        }
//      }
//    }

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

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
export const db = getFirestore(app);
export default app;
