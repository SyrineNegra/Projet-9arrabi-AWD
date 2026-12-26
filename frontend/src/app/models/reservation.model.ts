export type ReservationStatut = 'EN_ATTENTE' | 'CONFIRMEE' | 'ANNULEE' | string;

export interface Creneau {
  id?: number;
  date: string;
  heureDebut: string;
  heureFin: string;
  disponible: boolean;
  serviceId: number;
}

export interface Reservation {
  id?: number;
  date: string;
  statut: ReservationStatut;
  description: string;
  serviceId: number;
  userId: number;
  creneauId: number;
  creneau?: Creneau | { id: number } | null;
}

export interface ReservationPayload extends Omit<Reservation, 'creneau'> {
  creneau?: Creneau | { id: number } | null;
}