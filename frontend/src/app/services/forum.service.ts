import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import {
    CATEGORIES_FORUM,
    Commentaire,
    Publication
} from '../models/forum.model';

export type { Commentaire, Publication };
export { CATEGORIES_FORUM };

@Injectable({
    providedIn: 'root'
})
export class ForumService {
    constructor(
        private http: HttpClient,
        private api: ApiConfigService
    ) {}

    private get baseForum(): string {
        // Passe par la gateway (ex. http://localhost:8085) ; si le service est exposé en direct : 8199
        return `${this.api.apiBaseUrl}/api/forum`;
    }

    private get pubBase(): string {
        return `${this.baseForum}/publications`;
    }

    private get comBase(): string {
        return `${this.baseForum}/commentaire`;
    }

    // --- Publications (style standard) ---
    listPublications(): Observable<Publication[]> {
        return this.http.get<Publication[]>(this.pubBase);
    }

    getPublication(id: number): Observable<Publication> {
        return this.http.get<Publication>(`${this.pubBase}/${id}`);
    }

    createPublication(payload: Partial<Publication>): Observable<Publication> {
        return this.http.post<Publication>(this.pubBase, payload);
    }

    updatePublication(id: number, payload: Partial<Publication>): Observable<Publication> {
        return this.http.put<Publication>(`${this.pubBase}/${id}`, payload);
    }

    deletePublication(id: number): Observable<void> {
        return this.http.delete<void>(`${this.pubBase}/${id}`);
    }

    // --- Publications (alias compatibilité composants existants) ---
    getAllPublications(): Observable<Publication[]> {
        return this.listPublications();
    }

    getPublications(): Observable<Publication[]> {
        return this.listPublications();
    }

    getPublicationById(id: number): Observable<Publication> {
        return this.getPublication(id);
    }

    // --- Commentaires (style standard) ---
    listCommentaires(publicationId?: number): Observable<Commentaire[]> {
        const params =
            publicationId != null
                ? new HttpParams().set('publicationId', publicationId.toString())
                : undefined;
        return this.http.get<Commentaire[]>(this.comBase, { params });
    }

    getCommentaire(id: number): Observable<Commentaire> {
        return this.http.get<Commentaire>(`${this.comBase}/${id}`);
    }

    createCommentaire(payload: Partial<Commentaire>): Observable<Commentaire> {
        return this.http.post<Commentaire>(this.comBase, payload);
    }

    updateCommentaire(id: number, payload: Partial<Commentaire>): Observable<Commentaire> {
        return this.http.put<Commentaire>(`${this.comBase}/${id}`, payload);
    }

    deleteCommentaire(id: number): Observable<void> {
        return this.http.delete<void>(`${this.comBase}/${id}`);
    }

    // --- Commentaires (alias compatibilité composants existants) ---
    getCommentaires(): Observable<Commentaire[]> {
        return this.listCommentaires();
    }

    getCommentairesByPublication(publicationId: number): Observable<Commentaire[]> {
        return this.listCommentaires(publicationId);
    }
}