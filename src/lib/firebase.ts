// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "studio-5309214037-2c557",
  "appId": "1:637888010651:web:250e4664854687efeda93e",
  "apiKey": "AIzaSyDOp24jkBzlwFiJIh9UkkBv6d9oK6c0OcQ",
  "authDomain": "studio-5309214037-2c557.firebaseapp.com",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
