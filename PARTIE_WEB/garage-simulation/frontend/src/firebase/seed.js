import { db, collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp } from './config';

// Données inspirées de DatabaseSeeder.php
const CLIENTS_DATA = [
    { nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@email.com', telephone: '0601020304' },
    { nom: 'Martin', prenom: 'Marie', email: 'marie.martin@email.com', 'telephone': '0602030405' },
    { nom: 'Bernard', prenom: 'Pierre', email: 'pierre.bernard@email.com', 'telephone': '0603040506' },
];

const INTERVENTIONS_DATA = [
    { nom: 'Vidange', description: 'Vidange huile moteur complète', prix: 100000, duree: 3600 },
    { nom: 'Changement plaquettes de frein', description: 'Remplacement des plaquettes avant', prix: 150000, duree: 5400 },
    { nom: 'Changement pneus', description: 'Remplacement de 4 pneus', prix: 800000, duree: 7200 },
    { nom: 'Révision complète', description: 'Révision des 50000 km', prix: 250000, duree: 10800 },
    { nom: 'Diagnostic électronique', description: 'Lecture des codes erreurs', prix: 50000, duree: 1800 },
    { nom: 'Changement courroie distribution', description: 'Kit distribution complet', prix: 1200000, duree: 14400 },
    { nom: 'Climatisation', description: 'Recharge et contrôle climatisation', prix: 100000, duree: 2700 },
    { nom: 'Batterie', description: 'Remplacement batterie', prix: 250000, duree: 1200 },
];

const MARQUES = ['Renault', 'Peugeot', 'Citroen'];
const MODELES = ['Clio', '308', 'C3'];
const COULEURS = ['Noir', 'Blanc', 'Gris', 'Bleu', 'Rouge'];

function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateImmatriculation() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const l1 = letters[Math.floor(Math.random() * letters.length)];
    const l2 = letters[Math.floor(Math.random() * letters.length)];
    const num = Math.floor(100 + Math.random() * 900); // 100-999
    const l3 = letters[Math.floor(Math.random() * letters.length)];
    const l4 = letters[Math.floor(Math.random() * letters.length)];
    return `${l1}${l2}-${num}-${l3}${l4}`;
}

/**
 * Fonction pour effacer une collection entière (Attention !)
 */
async function clearCollection(collectionName) {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const deletePromises = [];

    // Ensure we handle both real Firebase snapshots and potential mock objects
    const docs = querySnapshot.docs || [];

    docs.forEach((docSnapshot) => {
        deletePromises.push(deleteDoc(doc(db, collectionName, docSnapshot.id)));
    });
    await Promise.all(deletePromises);
    console.log(`Collection ${collectionName} effacée.`);
}

/**
 * Fonction principale pour peupler la base de données
 */
export async function seedDatabase() {
    try {
        console.log("Démarrage du peuplement de la base de données Firebase...");

        // 1. Nettoyer les collections existantes pour éviter les doublons et nettoyer les données sans timestamp
        await clearCollection('clients');
        await clearCollection('voitures');
        await clearCollection('interventions');
        await clearCollection('reparations'); // Clean reparations as well just in case

        // 2. Ajouter les Interventions
        console.log("Ajout des interventions...");
        for (const intervention of INTERVENTIONS_DATA) {
            await addDoc(collection(db, 'interventions'), { ...intervention, createdAt: serverTimestamp() });
        }
        console.log(`${INTERVENTIONS_DATA.length} interventions ajoutées.`);

        // 3. Ajouter les Clients et leurs Voitures
        console.log("Ajout des clients et voitures...");
        for (const clientData of CLIENTS_DATA) {
            // Créer le client
            const clientRef = await addDoc(collection(db, 'clients'), { ...clientData, createdAt: serverTimestamp() });
            const clientId = clientRef.id;

            // Créer une voiture pour ce client
            const voitureData = {
                client_id: clientId, // Lien vers le document Client
                marque: getRandomItem(MARQUES),
                modele: getRandomItem(MODELES),
                immatriculation: generateImmatriculation(),
                annee: Math.floor(Math.random() * (2024 - 2015 + 1)) + 2015,
                couleur: getRandomItem(COULEURS),
                createdAt: serverTimestamp()
            };

            await addDoc(collection(db, 'voitures'), voitureData);
        }
        console.log(`${CLIENTS_DATA.length} clients et leurs voitures ajoutés.`);

        console.log("Peuplement terminé avec succès !");
        return { success: true, message: "Base de données peuplée avec succès !" };

    } catch (error) {
        console.error("Erreur lors du peuplement :", error);
        return { success: false, message: "Erreur : " + error.message };
    }
}
