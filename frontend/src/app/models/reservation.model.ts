export type ServiceId = number;
export type KeycloakUserId = string;

export interface Reservation {
  id: number;
  date: Date;
  statut: String;
  description: string;
  serviceId: ServiceId;
  userId: KeycloakUserId | number;
}