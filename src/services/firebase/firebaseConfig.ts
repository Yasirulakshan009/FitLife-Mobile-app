// For Firebase JS SDK v7.20.0 and later, measurementId is optional
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBqR946YgIiBxytzhwUAMjljfNQV2SRryg",
    authDomain: "fitlife-be686.firebaseapp.com",
    projectId: "fitlife-be686",
    storageBucket: "fitlife-be686.firebasestorage.app",
    messagingSenderId: "849605428721",
    appId: "1:849605428721:web:f5868dce07e164cfba3050",
    measurementId: "G-QETP9RT165"
  };


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);