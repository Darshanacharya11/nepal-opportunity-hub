
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBdf8qolCtO7pfcz2oQOGEDunJPcOx18Eg",
  authDomain: "nepal-opportunity-hub.firebaseapp.com",
  projectId: "nepal-opportunity-hub",
  storageBucket: "nepal-opportunity-hub.firebasestorage.app",
  messagingSenderId: "434966653000",
  appId: "1:434966653000:web:1f00fa5da793b9a16d507d",
  measurementId: "G-JDC4B9DX9Q"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
