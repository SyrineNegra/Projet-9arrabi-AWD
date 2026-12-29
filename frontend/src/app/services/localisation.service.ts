import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Localisation } from '../models/localisation.model';

export interface LocalisationPage {
  content: Localisation[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({ providedIn: 'root' })
export class LocalisationService {
  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get base(): string {
    return `${this.api.apiBaseUrl}/localisation`;
  }

  list(q?: string, page = 0, size = 10, sort = 'id,asc'): Observable<LocalisationPage> {
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size))
      .set('sort', sort);
    if (q) {
      params = params.set('q', q);
    }
    return this.http.get<LocalisationPage>(this.base, { params });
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
