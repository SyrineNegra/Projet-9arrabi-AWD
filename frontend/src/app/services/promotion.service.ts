import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import {
  CodePromo,
  Promotion,
  QuotaResponse,
  ValidationResponse
} from '../models/promotion.model';

@Injectable({
  providedIn: 'root'
})
export class PromotionService {
  constructor(private http: HttpClient, private api: ApiConfigService) {}

  private get basePromo(): string {
    return `${this.api.apiBaseUrl}/api/promotions`;
  }

  private get baseCodePromo(): string {
    return `${this.api.apiBaseUrl}/api/code-promo`;
  }

  // --- Promotions ---
  list(): Observable<Promotion[]> {
    return this.http.get<Promotion[]>(this.basePromo);
  }

  get(id: number): Observable<Promotion> {
    return this.http.get<Promotion>(`${this.basePromo}/${id}`);
  }

  create(payload: Promotion): Observable<Promotion> {
    return this.http.post<Promotion>(this.basePromo, payload);
  }

  update(id: number, payload: Promotion): Observable<Promotion> {
    return this.http.put<Promotion>(`${this.basePromo}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.basePromo}/${id}`);
  }

  activer(id: number): Observable<Promotion> {
    return this.http.put<Promotion>(`${this.basePromo}/${id}/activer`, {});
  }

  desactiver(id: number): Observable<Promotion> {
    return this.http.put<Promotion>(`${this.basePromo}/${id}/desactiver`, {});
  }

  validerPromotion(id: number): Observable<ValidationResponse | boolean> {
    return this.http.get<ValidationResponse | boolean>(`${this.basePromo}/${id}/valider`);
  }

  // --- Codes Promo ---
  listCodesPromo(): Observable<CodePromo[]> {
    return this.http.get<CodePromo[]>(this.baseCodePromo);
  }

  getCodePromo(id: number): Observable<CodePromo> {
    return this.http.get<CodePromo>(`${this.baseCodePromo}/${id}`);
  }

  listCodesByPromotion(promotionId: number): Observable<CodePromo[]> {
    return this.http.get<CodePromo[]>(`${this.baseCodePromo}/promotion/${promotionId}`);
  }

  genererCodePromo(promotionId: number): Observable<CodePromo> {
    return this.http.post<CodePromo>(`${this.baseCodePromo}/generer/${promotionId}`, {});
  }

  revoquerCodePromo(id: number): Observable<CodePromo> {
    return this.http.put<CodePromo>(`${this.baseCodePromo}/${id}/revoquer`, {});
  }

  utiliserCodePromo(code: string): Observable<CodePromo> {
    return this.http.post<CodePromo>(
        `${this.baseCodePromo}/utiliser/${encodeURIComponent(code)}`,
        {}
    );
  }

  validerCodePromo(code: string): Observable<ValidationResponse | boolean> {
    return this.http.get<ValidationResponse | boolean>(
        `${this.baseCodePromo}/valider/${encodeURIComponent(code)}`
    );
  }

  verifierQuota(id: number): Observable<QuotaResponse | number> {
    return this.http.get<QuotaResponse | number>(`${this.baseCodePromo}/${id}/quota`);
  }

  deleteCodePromo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseCodePromo}/${id}`);
  }
}