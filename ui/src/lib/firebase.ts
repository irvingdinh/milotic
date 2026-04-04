import { getAnalytics } from "firebase/analytics";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const app = initializeApp({
  apiKey: "AIzaSyAuEB4w2o-MwgH5KonfLjqB_OLmphXwo9c",
  authDomain: "project-milotic.firebaseapp.com",
  projectId: "project-milotic",
  storageBucket: "project-milotic.firebasestorage.app",
  messagingSenderId: "906445939845",
  appId: "1:906445939845:web:8f32f1f68b3f0c647db5ec",
  measurementId: "G-QRYN2MB26B",
});

export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
