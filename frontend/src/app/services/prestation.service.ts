import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServicePrestation } from '../models/service-prestation.model';
import { Devis, StatutDevis } from '../models/devis.model';

@Injectable({
  providedIn: 'root'
})
export class PrestationService {
  private readonly baseUrl = 'http://localhost:8096/prestation';

  constructor(private http: HttpClient) {}

  // ==================== Services Prestation ====================

  getAllServices(): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseUrl}/service-prestation/retrieve-all-service-prestations`);
  }

  getServiceById(id: number): Observable<ServicePrestation> {
    return this.http.get<ServicePrestation>(`${this.baseUrl}/service-prestation/retrieve-service-prestation/${id}`);
  }

  searchServices(motCle: string): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseUrl}/service-prestation/search/${encodeURIComponent(motCle)}`);
  }

  filterServices(categorie: string, prixMax: number): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(
      `${this.baseUrl}/service-prestation/retrieve-by-categorie-and-prix-max?categorie=${encodeURIComponent(categorie)}&prixMax=${prixMax}`
    );
  }

  getServicesByCategorie(categorie: string): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseUrl}/service-prestation/retrieve-by-categorie/${encodeURIComponent(categorie)}`);
  }

  getServicesByPrixMax(prixMax: number): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseUrl}/service-prestation/retrieve-by-prix-max/${prixMax}`);
  }

  getServicesSortedByPrix(direction: string = 'asc'): Observable<ServicePrestation[]> {
    return this.http.get<ServicePrestation[]>(`${this.baseUrl}/service-prestation/retrieve-all-sorted-by-prix?direction=${direction}`);
  }

  addService(service: ServicePrestation): Observable<ServicePrestation> {
    return this.http.post<ServicePrestation>(`${this.baseUrl}/service-prestation/add-service-prestation`, service);
  }

  modifyService(service: ServicePrestation): Observable<ServicePrestation> {
    return this.http.put<ServicePrestation>(`${this.baseUrl}/service-prestation/modify-service-prestation`, service);
  }

  deleteService(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/service-prestation/remove-service-prestation/${id}`);
  }

  // ==================== Devis ====================

  getAllDevis(): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseUrl}/devis/retrieve-all-devis`);
  }

  getDevisByService(serviceId: number): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseUrl}/devis/retrieve-devis-by-service/${serviceId}`);
  }

  getDevisByStatut(statut: StatutDevis): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseUrl}/devis/retrieve-by-statut/${statut}`);
  }

  getDevisByServiceAndStatut(serviceId: number, statut: StatutDevis): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseUrl}/devis/retrieve-by-service-and-statut/${serviceId}/${statut}`);
  }

  getDevisSortedByDate(serviceId: number): Observable<Devis[]> {
    return this.http.get<Devis[]>(`${this.baseUrl}/devis/retrieve-by-service-sorted-by-date/${serviceId}`);
  }

  addDevisToService(serviceId: number, devis: Devis): Observable<Devis> {
    return this.http.post<Devis>(`${this.baseUrl}/devis/add-devis/${serviceId}`, devis);
  }

  accepterDevis(id: number): Observable<Devis> {
    return this.http.put<Devis>(`${this.baseUrl}/devis/accepter-devis/${id}`, {});
  }

  annulerDevis(id: number): Observable<Devis> {
    return this.http.put<Devis>(`${this.baseUrl}/devis/annuler-devis/${id}`, {});
  }

  deleteDevis(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/devis/remove-devis/${id}`);
  }

  // ==================== Métier Avancé / Statistiques ====================

  getChiffreAffaires(serviceId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/devis/chiffre-affaires/${serviceId}`);
  }

  countDevisByStatut(serviceId: number, statut: StatutDevis): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/devis/count-by-service-and-statut/${serviceId}/${statut}`);
  }
}
