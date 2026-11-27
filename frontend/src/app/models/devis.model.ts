import { ServicePrestation } from './service-prestation.model';

export type StatutDevis = 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE' | 'ANNULE';

export interface Devis {
  idDevis?: number;
  description: string;
  statut?: StatutDevis;
  prixPropose: number;
  condition?: string;
  date?: string;
  dureeEstimee?: string;
  servicePrestation?: ServicePrestation;
}
