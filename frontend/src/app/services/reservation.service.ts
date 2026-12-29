import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Reservation } from '../models/reservation.model';

export interface Creneau {
  id?: number;
  date: string;
  heureDebut: string;
  heureFin: string;
  disponible: boolean;
  serviceId: number;
}

export interface ReservationPayload extends Omit<Reservation, 'creneau' | 'creneauId'> {
  creneauId?: number;
  creneau?: Creneau | { id: number } | null;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private readonly defaultGatewayBase = 'http://localhost:8085';

  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get baseUrl(): string {
    const raw = (this.api?.apiBaseUrl ?? '').trim();
    return `${this.api.apiBaseUrl}`;
  }

  private get reservationsBase(): string {
    return `${this.baseUrl}/api/reservations`;
  }

  private serviceReservationsBase(serviceId: number): string {
    return `${this.baseUrl}/api/services/${Number(serviceId)}/reservations`;
  }

  private serviceCreneauxBase(serviceId: number): string {
    return `${this.baseUrl}/api/services/${Number(serviceId)}/creneaux`;
  }

  private sanitizeCreneau(
      creneau: Creneau | Reservation['creneau'] | null | undefined,
      serviceId: number,
      creneauId?: number | null
  ): Creneau | { id: number } | null {
    if (creneau && 'heureDebut' in creneau) {
      return {
        ...(creneau.id != null ? { id: Number(creneau.id) } : {}),
        date: creneau.date,
        heureDebut: creneau.heureDebut,
        heureFin: creneau.heureFin,
        disponible: Boolean(creneau.disponible),
        serviceId: Number(creneau.serviceId ?? serviceId)
      };
    }
    const resolvedId = creneauId ?? creneau?.id;
    return resolvedId != null ? { id: Number(resolvedId) } : null;
  }

  private buildReservationPayload(
      serviceId: number,
      payload: ReservationPayload,
      creneau?: Creneau | null
  ): ReservationPayload {
    const sid = Number(serviceId);
    const resolvedCreneauId = payload.creneauId ?? creneau?.id ?? payload.creneau?.id ?? null;
    const creneauObj = (resolvedCreneauId != null || payload.creneau || creneau)
        ? this.sanitizeCreneau(creneau ?? payload.creneau, sid, resolvedCreneauId)
        : null;

    return {
      ...payload,
      serviceId: sid,
      ...(resolvedCreneauId != null ? { creneauId: Number(resolvedCreneauId) } : {}),
      ...(creneauObj ? { creneau: creneauObj } : {})
    };
  }

  // --- Reservations ---
  list(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.reservationsBase);
  }

  listByService(serviceId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.serviceReservationsBase(serviceId));
  }

  get(serviceId: number, reservationId: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.serviceReservationsBase(serviceId)}/${reservationId}`);
  }

  create(
      serviceId: number,
      payload: ReservationPayload,
      creneau?: Creneau | null
  ): Observable<Reservation> {
    const body = this.buildReservationPayload(serviceId, payload, creneau);
    return this.http.post<Reservation>(this.serviceReservationsBase(serviceId), body);
  }

  update(
      serviceId: number,
      reservationId: number,
      payload: ReservationPayload,
      creneau?: Creneau | null
  ): Observable<Reservation> {
    const body = this.buildReservationPayload(serviceId, payload, creneau);
    return this.http.put<Reservation>(
        `${this.serviceReservationsBase(serviceId)}/${reservationId}`,
        body
    );
  }

  updateWithoutPathId(
      serviceId: number,
      payload: ReservationPayload,
      reservationId?: number,
      creneau?: Creneau | null
  ): Observable<Reservation> {
    let params = new HttpParams();
    if (reservationId != null) {
      params = params.set('reservationId', String(reservationId));
    }
    const body = this.buildReservationPayload(serviceId, payload, creneau);
    return this.http.put<Reservation>(this.serviceReservationsBase(serviceId), body, { params });
  }

  confirmer(serviceId: number, reservationId: number): Observable<Reservation> {
    return this.http.patch<Reservation>(
        `${this.serviceReservationsBase(serviceId)}/${reservationId}/confirmer`,
        {}
    );
  }

  annuler(serviceId: number, reservationId: number): Observable<Reservation> {
    return this.http.patch<Reservation>(
        `${this.serviceReservationsBase(serviceId)}/${reservationId}/annuler`,
        {}
    );
  }

  delete(serviceId: number, reservationId: number): Observable<void> {
    return this.http.delete<void>(
        `${this.serviceReservationsBase(serviceId)}/supprimer/${reservationId}`
    );
  }

  deleteByParam(serviceId: number, reservationId: number): Observable<void> {
    const params = new HttpParams().set('reservationId', String(reservationId));
    return this.http.delete<void>(`${this.serviceReservationsBase(serviceId)}/supprimer`, { params });
  }

  // --- Creneaux ---
  listCreneauxByService(serviceId: number): Observable<Creneau[]> {
    return this.http.get<Creneau[]>(this.serviceCreneauxBase(serviceId));
  }

  listCreneauxDisponibles(serviceId: number): Observable<Creneau[]> {
    return this.http.get<Creneau[]>(`${this.serviceCreneauxBase(serviceId)}/disponibles`);
  }

  createCreneau(serviceId: number, payload: Creneau): Observable<Creneau> {
    const body: Creneau = {
      ...payload,
      serviceId: Number(serviceId),
      disponible: payload.disponible ?? true
    };
    return this.http.post<Creneau>(this.serviceCreneauxBase(serviceId), body);
  }

  verifierDisponibiliteCreneau(
      creneauId: number
  ): Observable<{ creneauId: number; disponible: boolean }> {
    return this.http.get<{ creneauId: number; disponible: boolean }>(
        `${this.reservationsBase}/creneaux/${Number(creneauId)}/disponibilite`
    );
  }

  deleteCreneau(creneauId: number): Observable<void> {
    return this.http.delete<void>(`${this.reservationsBase}/creneaux/${Number(creneauId)}`);
  }
}