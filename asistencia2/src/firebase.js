import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCwpasy3LhyJ8l8UemrGE4yTtbb-5TicXw",
  authDomain: "asistencia-app-8e243.firebaseapp.com",
  projectId: "asistencia-app-8e243",
  storageBucket: "asistencia-app-8e243.firebasestorage.app",
  messagingSenderId: "272676818565",
  appId: "1:272676818565:web:c63c50b68af1495123a3ec"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);