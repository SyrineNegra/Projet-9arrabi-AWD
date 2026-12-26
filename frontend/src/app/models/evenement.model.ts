export interface Evenement {
  id?: number;
  titre: string;
  description: string;
  dateDebut: string;
  dateFin: string;
  capacite: number;
  typeEvenement: string;
}

export interface Participation {
  id?: number;
  dateInscription: string;
  statut: string;
  evenement?: Evenement | { id: number } | null;
  evenementId?: number;
}