// For Firebase JS SDK v7.20.0 and later, measurementid is  optional
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDPPDWyAyyAdUCQjv9cgjcz5n4XnsaiWLQ",
  authDomain: "surveyhub-45a79.firebaseapp.com",
  projectId: "surveyhub-45a79",
  storageBucket: "surveyhub-45a79.firebasestorage.app",
  messagingSenderId: "553818761401",
  appId: "1:553818761401:web:4066fcee8cf3a952cad368",
  measurementId: "G-B9TK941Y19"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

console.log("Firebase Connected!");