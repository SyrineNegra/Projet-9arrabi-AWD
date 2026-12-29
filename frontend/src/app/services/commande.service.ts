import { Injectable } from '@angular/core';
import { ApiConfigService } from './api-config.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Commande } from '../models/commande.model';

@Injectable({
    providedIn: 'root'
})
export class CommandeService {

    constructor(private http: HttpClient, private api: ApiConfigService) {}

    private get base() {
        return `${this.api.apiBaseUrl}/api/commandes`;
    }

    list(): Observable<Commande[]> {
        return this.http.get<Commande[]>(this.base);
    }

    get(id: number): Observable<Commande> {
        return this.http.get<Commande>(`${this.base}/${id}`);
    }

    create(payload: Commande): Observable<Commande> {
        return this.http.post<Commande>(`${this.base}`, payload);
    }

    update(id: number, payload: Commande): Observable<Commande> {
        return this.http.put<Commande>(`${this.base}/${id}`, payload);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.base}/${id}`);
    }
    appliquerPromo(id: number, code: string) {
        return this.http.post(`${this.base}/${id}/appliquer-promo`, null, { params: { code } });
    }
}