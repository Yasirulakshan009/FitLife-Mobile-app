import { initializeApp } from "firebase/app";

import * as FirebaseAuth from "firebase/auth";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyBqR946YgIiBxytzhwUAMjljfNQV2SRryg",
  authDomain: "fitlife-be686.firebaseapp.com",
  projectId: "fitlife-be686",
  storageBucket: "fitlife-be686.firebasestorage.app",
  messagingSenderId: "849605428721",
  appId: "1:849605428721:web:f5868dce07e164cfba3050",
  measurementId: "G-QETP9RT165",
};

const app = initializeApp(firebaseConfig);

const getReactNativePersistence = (FirebaseAuth as any)
  .getReactNativePersistence;

export const auth = FirebaseAuth.initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);