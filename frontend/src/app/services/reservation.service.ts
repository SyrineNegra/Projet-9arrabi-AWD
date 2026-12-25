import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Reservation } from '../models/reservation.model';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get baseUrl(): string {
    const raw = (this.api.apiBaseUrl ?? '').trim();
    if (!raw || raw === 'http://localhost:8086' || raw === 'http://127.0.0.1:8086') {
      return '';
    }
    return raw.replace(/\/+$/, '');
  }

  private get reservationsBase(): string {
    return `${this.baseUrl}/api/reservations`;
  }

  private serviceReservationsBase(serviceId: number): string {
    return `${this.baseUrl}/api/services/${serviceId}/reservations`;
  }

  // GET /api/reservations
  list(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.reservationsBase);
  }

  // GET /api/services/{id}/reservations
  listByService(serviceId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.serviceReservationsBase(serviceId));
  }

  // GET /api/services/{id}/reservations/{reservationId}
  get(serviceId: number, reservationId: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.serviceReservationsBase(serviceId)}/${reservationId}`);
  }

  // POST /api/services/{id}/reservations
  create(serviceId: number, payload: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.serviceReservationsBase(serviceId), payload);
  }

  // PUT /api/services/{id}/reservations/{reservationId}
  update(serviceId: number, reservationId: number, payload: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.serviceReservationsBase(serviceId)}/${reservationId}`, payload);
  }

  // PUT /api/services/{id}/reservations (ID in body or query param)
  updateWithoutPathId(
      serviceId: number,
      payload: Reservation,
      reservationId?: number
  ): Observable<Reservation> {
    let params = new HttpParams();
    if (reservationId != null) {
      params = params.set('reservationId', String(reservationId));
    }
    return this.http.put<Reservation>(this.serviceReservationsBase(serviceId), payload, { params });
  }

  // PATCH /api/services/{id}/reservations/{reservationId}/confirmer
  confirmer(serviceId: number, reservationId: number): Observable<Reservation> {
    return this.http.patch<Reservation>(
        `${this.serviceReservationsBase(serviceId)}/${reservationId}/confirmer`,
        {}
    );
  }

  // PATCH /api/services/{id}/reservations/{reservationId}/annuler
  annuler(serviceId: number, reservationId: number): Observable<Reservation> {
    return this.http.patch<Reservation>(
        `${this.serviceReservationsBase(serviceId)}/${reservationId}/annuler`,
        {}
    );
  }

  // DELETE /api/services/{id}/reservations/supprimer/{reservationId}
  delete(serviceId: number, reservationId: number): Observable<void> {
    return this.http.delete<void>(`${this.serviceReservationsBase(serviceId)}/supprimer/${reservationId}`);
  }

  // DELETE /api/services/{id}/reservations/supprimer?reservationId=...
  deleteByParam(serviceId: number, reservationId: number): Observable<void> {
    const params = new HttpParams().set('reservationId', String(reservationId));
    return this.http.delete<void>(`${this.serviceReservationsBase(serviceId)}/supprimer`, { params });
  }
}