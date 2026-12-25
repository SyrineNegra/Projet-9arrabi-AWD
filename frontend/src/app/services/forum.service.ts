import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Publication {
    id?: number;
    titre: string;
    description: string;
    imageP?: string | null;
    categorie: string;
    nombre_likes?: number;
    auteurId?: string;
}

export interface Commentaire {
    id?: number;
    description: string;
    image?: string | null;
    publicationId?: number | null;
    auteurId?: string;
}

@Injectable({ providedIn: 'root' })
export class ForumService {
    private readonly base = '/api/forum';

    constructor(private readonly http: HttpClient) {}

    // Publications -> /api/forum/publications
    getPublications(): Observable<Publication[]> {
        return this.http.get<Publication[]>(`${this.base}/publications`);
    }

    getPublication(id: number): Observable<Publication> {
        return this.http.get<Publication>(`${this.base}/publications/${id}`);
    }

    createPublication(payload: Publication): Observable<Publication> {
        return this.http.post<Publication>(`${this.base}/publications`, payload);
    }

    updatePublication(id: number, payload: Partial<Publication>): Observable<Publication> {
        return this.http.put<Publication>(`${this.base}/publications/${id}`, payload);
    }

    deletePublication(id: number): Observable<{ deleted: boolean }> {
        return this.http.delete<{ deleted: boolean }>(`${this.base}/publications/${id}`);
    }

    // Commentaires -> /api/forum/commentaire
    getCommentaires(publicationId?: number): Observable<Commentaire[]> {
        let params = new HttpParams();
        if (publicationId != null) {
            params = params.set('publicationId', String(publicationId));
        }
        return this.http.get<Commentaire[]>(`${this.base}/commentaire`, { params });
    }

    getCommentaire(id: number): Observable<Commentaire> {
        return this.http.get<Commentaire>(`${this.base}/commentaire/${id}`);
    }

    createCommentaire(payload: Commentaire): Observable<Commentaire> {
        return this.http.post<Commentaire>(`${this.base}/commentaire`, payload);
    }

    updateCommentaire(id: number, payload: Partial<Commentaire>): Observable<Commentaire> {
        return this.http.put<Commentaire>(`${this.base}/commentaire/${id}`, payload);
    }

    deleteCommentaire(id: number): Observable<{ deleted: boolean }> {
        return this.http.delete<{ deleted: boolean }>(`${this.base}/commentaire/${id}`);
    }
}