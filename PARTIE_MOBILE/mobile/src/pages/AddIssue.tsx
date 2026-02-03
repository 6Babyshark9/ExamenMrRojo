import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonToast
} from '@ionic/react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { firestoreService } from '../services/firestoreService';

interface Voiture {
  id: string;
  marque: string;
  modele: string;
}

const AddIssue: React.FC = () => {
  const [voitures, setVoitures] = useState<Voiture[]>([]);
  const [selectedVoiture, setSelectedVoiture] = useState<string | undefined>();
  const [description, setDescription] = useState('');
  const [statut, setStatut] = useState<'en cours' | 'termine' | 'en attente'>('en attente');
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  
  useEffect(() => { 
    fetchVoitures();
  }, []);

  const fetchVoitures = async () => {
    try {
      const data = await firestoreService.getAll('Voitures');
      if (Array.isArray(data)) {
        setVoitures(data as unknown as Voiture[]);
      }
    } catch (e) {
      console.error("Failed to fetch cars", e);
    }
  };

  const handleSubmit = async () => {
    if (!selectedVoiture || !description) {
      setToastMessage('Veuillez remplir tous les champs.');
      setShowToast(true);
      return;
    }

    try {
      await firestoreService.add('Interventions', {
        voitureId: selectedVoiture,
        description,
        statut,
        date: new Date()
      });

      setToastMessage('Intervention signalée avec succès !');
      setShowToast(true);
      
      // Also show a local notification
      await LocalNotifications.schedule({
        notifications: [
          {
            title: "Intervention Signalée",
            body: `Votre intervention pour "${description}" a été enregistrée.`,
            id: 2,
            schedule: { at: new Date(Date.now() + 500) }
          }
        ]
      });

      setDescription('');
      setStatut('en attente');
      setSelectedVoiture(undefined);
    } catch (error) {
      setToastMessage('Erreur lors du signalement.');
      setShowToast(true);
      console.error(error);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Signaler une intervention</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Signaler une intervention</IonTitle>
          </IonToolbar>
        </IonHeader>
        
        <IonItem>
          <IonLabel position="stacked">Sélectionner une voiture</IonLabel>
          <IonSelect value={selectedVoiture} placeholder="Sélectionner" onIonChange={e => setSelectedVoiture(e.detail.value)}>
            {voitures.map(voiture => (
              <IonSelectOption key={voiture.id} value={voiture.id}>
                {voiture.marque} {voiture.modele}
              </IonSelectOption>
            ))}
          </IonSelect>
        </IonItem>
        
        <IonItem>
          <IonLabel position="stacked">Type d'intervention</IonLabel>
          <IonSelect value={description} placeholder="Sélectionner le type" onIonChange={e => setDescription(e.detail.value)}>
            <IonSelectOption value="Frein">Frein</IonSelectOption>
            <IonSelectOption value="Vidange">Vidange</IonSelectOption>
            <IonSelectOption value="Filtre">Filtre</IonSelectOption>
            <IonSelectOption value="Batterie">Batterie</IonSelectOption>
            <IonSelectOption value="Amortisseurs">Amortisseurs</IonSelectOption>
            <IonSelectOption value="Embrayage">Embrayage</IonSelectOption>
            <IonSelectOption value="Pneus">Pneus</IonSelectOption>
            <IonSelectOption value="Système de refroidissement">Système de refroidissement</IonSelectOption>
          </IonSelect>
        </IonItem>
        
        <IonItem>
          <IonLabel position="stacked">Statut</IonLabel>
          <IonSelect value={statut} onIonChange={e => setStatut(e.detail.value)}>
            <IonSelectOption value="en attente">En attente</IonSelectOption>
            <IonSelectOption value="en cours">En cours</IonSelectOption>
            <IonSelectOption value="termine">Terminé</IonSelectOption>
          </IonSelect>
        </IonItem>

        <div className="ion-padding-top">
          <IonButton expand="block" onClick={handleSubmit} color="danger">
            Signaler
          </IonButton>
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2000}
        />
      </IonContent>
    </IonPage>
  );
};

export default AddIssue;
