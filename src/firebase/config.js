// src/firebase/config.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyA8hhZcCBQ_pamiXfJoAjtZ88t-hyuMPno",
  authDomain: "petfood-61cc1.firebaseapp.com",
  projectId: "petfood-61cc1",
  storageBucket: "petfood-61cc1.firebasestorage.app",
  messagingSenderId: "953229020171",
  appId: "1:953229020171:web:01c5c22226b31538214b0e",
  measurementId: "G-XQYBEZBK70"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app); // ← NUEVO

console.log('✅ Firebase configurado correctamente para PetFood');