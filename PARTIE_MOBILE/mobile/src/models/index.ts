export interface Client {
  id?: string;
  nom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  capital: number;
}

export interface Voiture {
  id?: string;
  marque: string;
  modele: string;
  annee: number;
  immatriculation: string;
  clientId: string; // Foreign key to Clients
}

export interface Intervention {
  id?: string;
  voitureId: string;
  date: any; // Can be Timestamp or Date
  description: string;
  statut: 'en cours' | 'termine' | 'en attente' | 'paye';
  prixTotal: number;
}

export interface Reparation {
  id?: string;
  interventionId: string;
  piece: string;
  prix: number;
  quantite: number;
}

