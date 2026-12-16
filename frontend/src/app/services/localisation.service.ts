import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Localisation } from '../models/localisation.model';

@Injectable({ providedIn: 'root' })
export class LocalisationService {
  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get base(): string {
    return `${this.api.apiBaseUrl}/localisation`;
  }

  list(): Observable<Localisation[]> {
    return this.http.get<Localisation[]>(this.base);
  }

  get(id: number): Observable<Localisation> {
    return this.http.get<Localisation>(`${this.base}/${id}`);
  }

  create(payload: Localisation): Observable<Localisation> {
    return this.http.post<Localisation>(this.base, payload);
  }

  update(id: number, payload: Localisation): Observable<Localisation> {
    return this.http.put<Localisation>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
