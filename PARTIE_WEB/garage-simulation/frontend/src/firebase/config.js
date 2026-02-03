import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import {
    getFirestore,
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp
} from "firebase/firestore";
import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyC9Zxp2_AUqt0gvBkSaqMLI-J5EOWIVC_o",
    authDomain: "garage-simulation-61c7a.firebaseapp.com",
    projectId: "garage-simulation-61c7a",
    storageBucket: "garage-simulation-61c7a.firebasestorage.app",
    messagingSenderId: "814574805034",
    appId: "1:814574805034:web:aed050a2f922fe9ca52353",
    measurementId: "G-P68LJL90P4"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const auth = getAuth(app);

export {
    analytics, db, auth,
    collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc,
    query, where, orderBy, limit, serverTimestamp,
    signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged
};