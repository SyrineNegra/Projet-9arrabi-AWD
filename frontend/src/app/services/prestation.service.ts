import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Devis, PrestataireStatsDTO, ServicePrestation, StatutDevis } from '../models/prestation.model';
import {KeycloakUser} from "../models/user.model";

@Injectable({ providedIn: 'root' })
export class PrestationService {
  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get baseServices(): string {
    return `${this.api.apiBaseUrl}/api/services`;
  }

  private get baseDevis(): string {
    return `${this.api.apiBaseUrl}/api/devis`;
  }

  list(): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(this.baseServices);
  }

  mesPrestations(): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseServices}/mes-prestations`);
  }

  get(id: number): Observable<ServicePrestation> {
    return this.http.get<ServicePrestation>(`${this.baseServices}/${id}`);
  }

  create(payload: ServicePrestation): Observable<ServicePrestation> {
    return this.http.post<ServicePrestation>(this.baseServices, payload);
  }

  update(id: number, payload: ServicePrestation): Observable<ServicePrestation> {
    const body: ServicePrestation = { ...payload, idServicePrestation: id };
    return this.http.put<ServicePrestation>(`${this.baseServices}/modify-service-prestation`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseServices}/${id}`);
  }

  search(motCle: string): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseServices}/search/${encodeURIComponent(motCle)}`);
  }

  byPrixMax(prixMax: number): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseServices}/retrieve-by-prix-max/${prixMax}`);
  }

  byCategorie(categorie: string): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseServices}/retrieve-by-categorie/${encodeURIComponent(categorie)}`);
  }

  byCategorieSortedByPrix(categorie: string): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(
        `${this.baseServices}/retrieve-by-categorie-sorted-by-prix/${encodeURIComponent(categorie)}`
    );
  }

  byCategorieAndPrixMax(categorie: string, prixMax: number): Observable<ServicePrestation[]> {
    const params = new HttpParams().set('categorie', categorie).set('prixMax', prixMax);
    return this.http.get<ServicePrestation[]>(`${this.baseServices}/retrieve-by-categorie-and-prix-max`, { params });
  }

  allSortedByPrix(direction: 'asc' | 'desc' = 'asc'): Observable<ServicePrestation[]> {
    const params = new HttpParams().set('direction', direction);
    return this.http.get<ServicePrestation[]>(`${this.baseServices}/retrieve-all-sorted-by-prix`, { params });
  }

  // --- Devis ---
  listDevis(): Observable<Devis[]> {
    return this.http.get<Devis[]>(this.baseDevis);
  }

  getDevis(id: number): Observable<Devis> {
    return this.http.get<Devis>(`${this.baseDevis}/${id}`);
  }

  createDevis(payload: Devis, serviceId?: number): Observable<Devis> {
    const cleanPayload: Devis = { ...payload };
    if (!cleanPayload.dureeEstimee) {
      delete cleanPayload.dureeEstimee;
    }
    const url = serviceId != null ? `${this.baseDevis}/${serviceId}` : this.baseDevis;
    return this.http.post<Devis>(url, cleanPayload);
  }

  updateDevis(payload: Devis): Observable<Devis> {
    return this.http.put<Devis>(this.baseDevis, payload);
  }

  deleteDevis(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseDevis}/${id}`);
  }

  accepterDevis(id: number): Observable<Devis> {
    return this.http.put<Devis>(`${this.baseDevis}/accepter-devis/${id}`, {});
  }

  refuserDevis(id: number): Observable<Devis> {
    return this.http.put<Devis>(`${this.baseDevis}/refuser-devis/${id}`, {});
  }

  annulerDevis(id: number): Observable<Devis> {
    return this.http.put<Devis>(`${this.baseDevis}/annuler-devis/${id}`, {});
  }

  affecterDevis(devisId: number, serviceId: number): Observable<Devis> {
    return this.http.put<Devis>(`${this.baseDevis}/affecter-a-service/${devisId}/${serviceId}`, {});
  }

  desaffecterDevis(devisId: number): Observable<Devis> {
    return this.http.put<Devis>(`${this.baseDevis}/desaffecter/${devisId}`, {});
  }

  devisByService(serviceId: number): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseDevis}/retrieve-devis-by-service/${serviceId}`);
  }

  devisByStatut(statut: StatutDevis): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseDevis}/retrieve-by-statut/${encodeURIComponent(statut)}`);
  }

  devisByServiceAndStatut(serviceId: number, statut: StatutDevis): Observable<Devis[]> {
    return this.http.get<Devis[]>(
        `${this.baseDevis}/retrieve-by-service-and-statut/${serviceId}/${encodeURIComponent(statut)}`
    );
  }

  devisByServiceSortedByDate(serviceId: number): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseDevis}/retrieve-by-service-sorted-by-date/${serviceId}`);
  }

  devisBetweenDates(dateDebut: string, dateFin: string): Observable<Devis[]> {
    const params = new HttpParams().set('dateDebut', dateDebut).set('dateFin', dateFin);
    return this.http.get<Devis[]>(`${this.baseDevis}/retrieve-by-date-between`, { params });
  }

  searchDevis(opts: { statut?: string; categorie?: string; direction?: 'asc' | 'desc' }): Observable<Devis[]> {
    let params = new HttpParams();
    if (opts.statut) params = params.set('statut', opts.statut);
    if (opts.categorie) params = params.set('categorie', opts.categorie);
    if (opts.direction) params = params.set('direction', opts.direction);
    return this.http.get<Devis[]>(`${this.baseDevis}/search`, { params });
  }

  mesDevis(): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseDevis}/mes-devis`);
  }

  mesDevisPrestataire(): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseDevis}/mes-devis-prestataire`);
  }

  countDevisByServiceAndStatut(serviceId: number, statut: StatutDevis): Observable<number> {
    return this.http.get<number>(
        `${this.baseDevis}/count-by-service-and-statut/${serviceId}/${encodeURIComponent(statut)}`
    );
  }

  chiffreAffairesService(serviceId: number): Observable<number> {
    return this.http.get<number>(`${this.baseDevis}/chiffre-affaires/${serviceId}`);
  }

  statsPrestataire(): Observable<PrestataireStatsDTO> {
    return this.http.get<PrestataireStatsDTO>(`${this.baseDevis}/stats-prestataire`);
  }


getKeycloakUsers(role?: string): Observable<KeycloakUser[]> {
  let params = new HttpParams();
  if (role && role.trim()) {
  params = params.set('role', role.trim());
}
return this.http.get<KeycloakUser[]>(`${this.api.apiBaseUrl}/auth/users`, { params });
}
}