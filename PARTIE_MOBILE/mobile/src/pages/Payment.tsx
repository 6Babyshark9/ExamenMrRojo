import React, { useState, useEffect } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButton,
  IonItem,
  IonLabel,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  useIonToast,
  IonSelect,
  IonSelectOption,
  IonText,
  IonSpinner
} from "@ionic/react";
import { firestoreService } from "../services/firestoreService";
import { auth } from "../firebaseConfig";
import { Client, Intervention, Voiture } from "../models";

interface RepairedIntervention extends Intervention {
  marque: string;
  modele: string;
}

const Payment: React.FC = () => {
  const [interventions, setInterventions] = useState<RepairedIntervention[]>([]);
  const [selectedIntervention, setSelectedIntervention] = useState<RepairedIntervention | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [present] = useIonToast();

  const clientId = auth.currentUser?.uid || 'client_1'; // Use logged in user or fallback for demo

  useEffect(() => {
    fetchData();
  }, [clientId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Client info
      const clientData = await firestoreService.getById('Clients', clientId);
      if (clientData) {
        setClient(clientData as unknown as Client);
      }

      // 2. Fetch Client's cars
      const cars = await firestoreService.query('Voitures', 'clientId', '==', clientId);
      const carIds = (cars as unknown as Voiture[]).map(c => c.id);

      if (carIds.length > 0) {
        // 3. Fetch finished interventions for these cars
        const allInterventions = await firestoreService.getAll('Interventions');
        const userInterventions = (allInterventions as unknown as Intervention[])
          .filter(i => carIds.includes(i.voitureId) && i.statut === 'termine');

        // Map with car info
        const mapped = userInterventions.map(i => {
          const car = (cars as unknown as Voiture[]).find(c => c.id === i.voitureId);
          return {
            ...i,
            marque: car?.marque || 'Inconnu',
            modele: car?.modele || 'Véhicule'
          };
        });

        setInterventions(mapped);
      }
    } catch (error) {
      console.error("Error fetching payment data:", error);
      present({
        message: "Erreur lors du chargement des données.",
        duration: 3000,
        color: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!selectedIntervention || !client || !client.id) return;

    if (client.capital < selectedIntervention.prixTotal) {
      present({
        message: "Capital insuffisant pour effectuer ce paiement.",
        duration: 3000,
        color: "warning",
      });
      return;
    }

    try {
      // 1. Deduct capital from client
      const newCapital = client.capital - selectedIntervention.prixTotal;
      await firestoreService.update('Clients', client.id, { capital: newCapital });

      // 2. Update intervention status
      if (selectedIntervention.id) {
        await firestoreService.update('Interventions', selectedIntervention.id, { statut: 'paye' });
      }

      present({
        message: "Paiement effectué avec succès via votre capital!",
        duration: 3000,
        color: "success",
      });

      // Refresh data
      setSelectedIntervention(null);
      fetchData();
    } catch (error) {
      console.error("Payment error:", error);
      present({
        message: "Échec du paiement.",
        duration: 3000,
        color: "danger",
      });
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Paiement des Réparations</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {loading ? (
          <div style={{ textAlign: 'center', marginTop: '20%' }}>
            <IonSpinner name="crescent" />
            <p>Chargement...</p>
          </div>
        ) : (
          <>
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Interventions à régler</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                {interventions.length === 0 ? (
                  <IonText color="medium">
                    <p style={{ textAlign: 'center' }}>Aucune intervention en attente de paiement.</p>
                  </IonText>
                ) : (
                  <IonItem>
                    <IonLabel position="stacked">Choisir une intervention</IonLabel>
                    <IonSelect 
                      placeholder="Sélectionner" 
                      value={selectedIntervention}
                      onIonChange={e => setSelectedIntervention(e.detail.value)}
                    >
                      {interventions.map(inter => (
                        <IonSelectOption key={inter.id} value={inter}>
                          {inter.marque} {inter.modele} - {inter.description} ({inter.prixTotal}€)
                        </IonSelectOption>
                      ))}
                    </IonSelect>
                  </IonItem>
                )}
              </IonCardContent>
            </IonCard>

            {client && (
              <IonCard>
                <IonCardHeader>
                  <IonCardTitle>Votre Compte</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                   <IonText color="primary">
                      <h2>Capital disponible : {client.capital.toFixed(2)}€</h2>
                   </IonText>
                </IonCardContent>
              </IonCard>
            )}

            {selectedIntervention && client && (
              <IonCard color="light">
                <IonCardHeader>
                  <IonCardTitle>Détails du Paiement</IonCardTitle>
                  <IonText color="dark">
                    <h3>Total à payer : {selectedIntervention.prixTotal}€</h3>
                  </IonText>
                </IonCardHeader>
                <IonCardContent>
                  <IonText color="medium">
                    <p>Le montant sera directement déduit de votre capital.</p>
                  </IonText>

                  <div style={{ marginTop: "20px" }}>
                    <IonButton
                      expand="block"
                      onClick={handlePayment}
                      disabled={client.capital < selectedIntervention.prixTotal}
                    >
                      Confirmer le paiement ({selectedIntervention.prixTotal}€)
                    </IonButton>
                  </div>
                </IonCardContent>
              </IonCard>
            )}
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Payment;
