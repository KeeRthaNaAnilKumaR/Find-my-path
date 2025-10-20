import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCZGX5eeIh9AYgnTEgYcOHHRLUBcX1gk-o",
  authDomain: "trip-174f2.firebaseapp.com",
  projectId: "trip-174f2",
  storageBucket: "trip-174f2.firebasestorage.app",
  messagingSenderId: "4621779745",
  appId: "1:4621779745:web:779bcf9be793bdeabc7460",
  measurementId: "G-MGDCPCJWNV",
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, analytics, auth, db };
