export type StatutDevis = 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE' | 'ANNULE' | string;

export interface ServicePrestation {
  idServicePrestation?: number;
  nom: string;
  description: string;
  prix: number;
  duree: number;
  categorie: string;
  prestataireUsername?: string | null;
  prestataireNom?: string | null;
  prestataireTelephone?: string | null;
}

export interface Devis {
  idDevis?: number;
  date?: string;
  prixPropose: number;
  dureeEstimee?: string;
  description?: string;
  condition?: string;
  clientUsername?: string | null;
  clientNom?: string | null;
  clientTelephone?: string | null;
  statut?: StatutDevis;
  servicePrestation?: ServicePrestation | null;
}

export interface PrestataireStatsDTO {
  nbPrestations: number;
  chiffreAffairesTotal: number;
  nbEnAttente: number;
  nbAcceptes: number;
  nbRefuses: number;
  nbAnnules: number;
  tauxAcceptation: number;
  chiffreAffaires?: number;
  enAttente?: number;
  acceptes?: number;
  refuses?: number;
  annules?: number;
}