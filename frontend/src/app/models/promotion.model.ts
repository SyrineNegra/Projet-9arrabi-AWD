export type TypeReduction = 'POURCENTAGE' | 'MONTANT_FIXE' | string;
export type StatutPromotion = 'ACTIVE' | 'INACTIVE' | 'EXPIREE' | string;
export type StatutCodePromo = 'ACTIF' | 'EXPIRE' | 'REVOQUE' | 'EPUISE' | string;

export interface CodePromo {
  id?: number;
  code: string;
  quota: number;
  status: StatutCodePromo;
  dateExpiration: string;
  promotionId?: number;
}

export interface Promotion {
  id?: number;
  titre: string;
  description: string;
  typeReduction: TypeReduction;
  valeur: number;
  dateDebut: string;
  dateFin: string;
  statut: StatutPromotion;
  codesPromo?: CodePromo[];
}

export interface QuotaResponse {
  quota?: number;
  reste?: number;
}

export interface ValidationResponse {
  valide?: boolean;
  valid?: boolean;
  message?: string;
}