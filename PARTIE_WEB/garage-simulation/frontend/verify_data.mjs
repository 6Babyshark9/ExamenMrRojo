import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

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
const db = getFirestore(app);

async function checkData() {
    try {
        console.log("Fetching voitures...");
        const snapshot = await getDocs(collection(db, 'voitures'));
        if (snapshot.empty) {
            console.log("No cars found.");
        } else {
            console.log("Cars found:");
            snapshot.forEach(doc => {
                const data = doc.data();
                console.log(`- ${data.marque} ${data.modele}: ${data.immatriculation}`);
            });
        }
    } catch (e) {
        console.error("Error fetching data:", e.message);
    }
}

checkData();
