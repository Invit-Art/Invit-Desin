import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDPiu_Lc1XmFEqvnZChACgPIt7Fi9kXdIo",
  authDomain: "invitdesingart-invitations.firebaseapp.com",
  projectId: "invitdesingart-invitations",
  storageBucket: "invitdesingart-invitations.firebasestorage.app",
  messagingSenderId: "16996464405",
  appId: "1:16996464405:web:6e38afcda90ac347b59b1c",
  measurementId: "G-7VNNKD99NW"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);