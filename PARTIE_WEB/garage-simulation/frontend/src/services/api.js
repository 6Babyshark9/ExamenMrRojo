import {
    db,
    auth,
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
    serverTimestamp,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from '@/firebase/config'

// Helper pour convertir les docs Firestore en objets simples
const mapDoc = (doc) => ({ id: doc.id, ...doc.data() })
const mapDocs = (snapshot) => snapshot.docs.map(mapDoc)

export default {
    // Auth
    login: async ({ email, password }) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, password)
        return { data: { data: { user: userCredential.user, token: userCredential.user.accessToken } } }
    },
    register: async ({ email, password }) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)
        return { data: { data: { user: userCredential.user, token: userCredential.user.accessToken } } }
    },
    logout: () => signOut(auth),
    getUser: () => new Promise((resolve, reject) => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            unsubscribe()
            if (user) resolve({ data: { data: { user } } })
            else reject(new Error('Non authentifié'))
        })
    }),

    // Clients
    getClients: async () => {
        const snapshot = await getDocs(collection(db, 'clients'))
        return { data: { data: mapDocs(snapshot) } }
    },
    getClient: async (id) => {
        const docRef = await getDoc(doc(db, 'clients', id))
        return { data: { data: mapDoc(docRef) } }
    },
    createClient: async (data) => {
        const docRef = await addDoc(collection(db, 'clients'), { ...data, createdAt: serverTimestamp() })
        return { data: { data: { id: docRef.id, ...data } } }
    },
    updateClient: async (id, data) => {
        await updateDoc(doc(db, 'clients', id), data)
        return { data: { data: { id, ...data } } }
    },
    deleteClient: (id) => deleteDoc(doc(db, 'clients', id)),

    // Voitures
    getVoitures: async (params) => {
        let q = collection(db, 'voitures')
        if (params?.client_id) {
            q = query(q, where('client_id', '==', params.client_id))
        }
        const snapshot = await getDocs(q)
        return { data: { data: mapDocs(snapshot) } }
    },
    createVoiture: async (data) => {
        const docRef = await addDoc(collection(db, 'voitures'), { ...data, createdAt: serverTimestamp() })
        return { data: { data: { id: docRef.id, ...data } } }
    },
    updateVoiture: async (id, data) => {
        await updateDoc(doc(db, 'voitures', id), data)
        return { data: { data: { id, ...data } } }
    },
    deleteVoiture: (id) => deleteDoc(doc(db, 'voitures', id)),

    // Interventions
    getInterventions: async () => {
        const snapshot = await getDocs(query(collection(db, 'interventions'), orderBy('createdAt', 'desc')))
        return { data: { data: mapDocs(snapshot) } }
    },
    createIntervention: async (data) => {
        const docRef = await addDoc(collection(db, 'interventions'), { ...data, createdAt: serverTimestamp() })
        return { data: { data: { id: docRef.id, ...data } } }
    },
    updateIntervention: async (id, data) => {
        await updateDoc(doc(db, 'interventions', id), data)
        return { data: { data: { id, ...data } } }
    },
    deleteIntervention: (id) => deleteDoc(doc(db, 'interventions', id)),

    // Réparations
    getReparations: async () => {
        const snapshot = await getDocs(query(collection(db, 'reparations'), orderBy('createdAt', 'desc')))
        return { data: { data: mapDocs(snapshot) } }
    },
    createReparation: async (data) => {
        const docRef = await addDoc(collection(db, 'reparations'), { ...data, status: 'en_attente', createdAt: serverTimestamp() })
        return { data: { data: { id: docRef.id, ...data } } }
    },
    updateReparation: async (id, data) => {
        await updateDoc(doc(db, 'reparations', id), data)
        return { data: { data: { id, ...data } } }
    },
    deleteReparation: (id) => deleteDoc(doc(db, 'reparations', id)),
    demarrerReparation: async (id) => {
        const data = { status: 'en_cours', date_debut: serverTimestamp() }
        await updateDoc(doc(db, 'reparations', id), data)
        return { data: { data: { id, ...data } } }
    },
    terminerReparation: async (id) => {
        const data = { status: 'terminee', date_fin: serverTimestamp() }
        await updateDoc(doc(db, 'reparations', id), data)
        return { data: { data: { id, ...data } } }
    },

    // Suivi (Public)
    getSuivi: async (immatriculation) => {
        const q = query(collection(db, 'reparations'), where('immatriculation', '==', immatriculation), limit(1))
        const snapshot = await getDocs(q)
        if (snapshot.empty) throw new Error('Aucune réparation trouvée')
        return { data: { data: mapDoc(snapshot.docs[0]) } }
    },

    // Dashboard & Stats
    getGarageStatus: async () => {
        // Obtenir les réparations en cours
        const qEnCours = query(collection(db, 'reparations'), where('status', '==', 'en_cours'));
        const snapshotEnCours = await getDocs(qEnCours);
        const reparationsEnCours = mapDocs(snapshotEnCours);

        const maxPlaces = 2; // Capacité du garage définie à 2
        const placesOccupees = reparationsEnCours.length;

        return {
            data: {
                data: {
                    places_restantes: Math.max(0, maxPlaces - placesOccupees),
                    max_places: maxPlaces,
                    peut_demarrer: placesOccupees < maxPlaces,
                    reparations_en_cours: reparationsEnCours
                }
            }
        };
    },

    getStatistiques: async () => {
        // Récupérer toutes les réparations
        const snapshotReparations = await getDocs(collection(db, 'reparations'));
        const reparations = mapDocs(snapshotReparations);

        const enAttente = reparations.filter(r => r.status === 'en attente').length;
        const enCours = reparations.filter(r => r.status === 'en cours').length;
        const terminees = reparations.filter(r => r.status === 'terminee').length;

        // Calculer le chiffre d'affaires (somme des prix des réparations terminées)
        // Note: Cela suppose que l'objet réparation a un champ 'prix'
        const ca = reparations
            .filter(r => r.status === 'terminee')
            .reduce((total, r) => total + (Number(r.prix) || 0), 0);

        // Compter les clients
        const snapshotClients = await getDocs(collection(db, 'clients'));
        const nombreClients = snapshotClients.size;

        return {
            data: {
                data: {
                    reparations: {
                        en_attente: enAttente,
                        en_cours: enCours,
                        terminees: terminees
                    },
                    montant_total: ca,
                    montant_total_formate: new Intl.NumberFormat('fr-MG', { style: 'currency', currency: 'MGA' }).format(ca),
                    nombre_clients: nombreClients
                }
            }
        };
    }
}
