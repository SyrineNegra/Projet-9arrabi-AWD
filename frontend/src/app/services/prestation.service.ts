import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Service } from '../models/service.model';

@Injectable({ providedIn: 'root' })
export class PrestationService {
  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get base(): string {
    return `${this.api.apiBaseUrl}/api/services`;
  }

  list(): Observable<Service[]> {
    return this.http.get<Service[]>(this.base);
  }

  get(id: number): Observable<Service> {
    return this.http.get<Service>(`${this.base}/${id}`);
  }

  create(payload: Service): Observable<Service> {
    return this.http.post<Service>(this.base, payload);
  }

  update(id: number, payload: Service): Observable<Service> {
    const body: Service = { ...payload, idServicePrestation: id };
    return this.http.put<Service>(`${this.base}/modify-service-prestation`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  search(motCle: string): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.base}/search/${encodeURIComponent(motCle)}`);
  }

  byPrixMax(prixMax: number): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.base}/retrieve-by-prix-max/${prixMax}`);
  }

  byCategorie(categorie: string): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.base}/retrieve-by-categorie/${encodeURIComponent(categorie)}`);
  }

  byCategorieSortedByPrix(categorie: string): Observable<Service[]> {
    return this.http.get<Service[]>(
        `${this.base}/retrieve-by-categorie-sorted-by-prix/${encodeURIComponent(categorie)}`
    );
  }

  byCategorieAndPrixMax(categorie: string, prixMax: number): Observable<Service[]> {
    const params = new HttpParams()
        .set('categorie', categorie)
        .set('prixMax', prixMax);
    return this.http.get<Service[]>(`${this.base}/retrieve-by-categorie-and-prix-max`, { params });
  }

  allSortedByPrix(): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.base}/retrieve-all-sorted-by-prix`);
  }
}