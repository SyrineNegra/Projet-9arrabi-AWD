import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';
import { Evenement, Participation } from '../models/evenement.model';
import { Localisation } from '../models/localisation.model';

export type ParticipationStatut = 'EN_ATTENTE' | 'CONFIRMEE' | 'ANNULEE' | string;

export interface ParticipationPayload {
    dateInscription?: string;
    statut?: ParticipationStatut;
    evenement?: Evenement | { id: number } | null;
}

@Injectable({
    providedIn: 'root'
})
export class EvenementService {
    private readonly defaultGatewayBase = 'http://localhost:8085';

    constructor(private http: HttpClient, private api: ApiConfigService) {}

    private get baseUrl(): string {
        const raw = (this.api?.apiBaseUrl ?? '').trim();
        if (!raw) {
            return this.defaultGatewayBase;
        }
        return raw.replace(/\/+$/, '');
    }

    private get evenementBase(): string {
        return `${this.baseUrl}/api/evenements`;
    }

    private get participationBase(): string {
        return `${this.baseUrl}/api/participations`;
    }

    // --- Evenements ---
    list(): Observable<Evenement[]> {
        return this.listEvenements();
    }

    listEvenements(): Observable<Evenement[]> {
        return this.http.get<Evenement[]>(this.evenementBase);
    }

    getEvenement(id: number): Observable<Evenement> {
        return this.http.get<Evenement>(`${this.evenementBase}/${id}`);
    }

    createEvenement(payload: Evenement): Observable<Evenement> {
        return this.http.post<Evenement>(this.evenementBase, payload);
    }

    updateEvenement(id: number, payload: Evenement): Observable<Evenement> {
        return this.http.put<Evenement>(`${this.evenementBase}/${id}`, payload);
    }

    deleteEvenement(id: number): Observable<void> {
        return this.http.delete<void>(`${this.evenementBase}/${id}`);
    }

    // Localisation d'un événement : le backend Evenement la récupère via OpenFeign
    getLocalisationEvenement(id: number): Observable<Localisation> {
        return this.http.get<Localisation>(`${this.evenementBase}/${id}/localisation`);
    }

    // --- Participations ---
    listParticipations(): Observable<Participation[]> {
        return this.http.get<Participation[]>(this.participationBase);
    }

    getParticipation(id: number): Observable<Participation> {
        return this.http.get<Participation>(`${this.participationBase}/${id}`);
    }

    // Participations de l'utilisateur connecté (identifié par son token Keycloak)
    mesParticipations(): Observable<Participation[]> {
        return this.http.get<Participation[]>(`${this.participationBase}/mes-participations`);
    }

    // Bouton "Participer" : aucun corps n'est nécessaire,
    // le backend prend l'utilisateur dans le token et fixe la date et le statut.
    participer(evenementId: number): Observable<Participation> {
        return this.http.post<Participation>(
            `${this.participationBase}/evenement/${evenementId}`,
            null
        );
    }

    private sanitizeEvenement(ev: Evenement): Evenement {
        const { participations, ...evSansParticipations } = ev as Evenement & {
            participations?: unknown;
        };
        return {
            ...evSansParticipations,
            id: Number(ev.id),
            titre: ev.titre ?? '',
            description: ev.description ?? '',
            capacite: Number(ev.capacite) || 0,
            typeEvenement: ev.typeEvenement ?? 'CONFERENCE',
            dateDebut: ev.dateDebut,
            dateFin: ev.dateFin
        };
    }

    createParticipation(
        evenementId: number,
        payload: ParticipationPayload = {},
        evenement?: Evenement | null
    ): Observable<Participation> {
        const id = Number(evenementId);
        const sourceEv =
            evenement ??
            (payload.evenement && 'titre' in payload.evenement
                ? (payload.evenement as Evenement)
                : null);

        const evenementPayload: Evenement | { id: number } =
            sourceEv != null
                ? this.sanitizeEvenement(sourceEv)
                : { id: Number(payload.evenement?.id ?? id) };

        const body: ParticipationPayload = {
            dateInscription: payload.dateInscription ?? new Date().toISOString(),
            statut: payload.statut ?? 'EN_ATTENTE',
            evenement: evenementPayload
        };

        return this.http.post<Participation>(
            `${this.participationBase}/evenement/${id}`,
            body
        );
    }

    rejoindreEvenement(
        evenement: Evenement,
        statut: ParticipationStatut = 'CONFIRMEE'
    ): Observable<Participation> {
        return this.createParticipation(
            Number(evenement.id),
            {
                dateInscription: new Date().toISOString(),
                statut
            },
            evenement
        );
    }

    annulerParticipation(id: number): Observable<Participation> {
        return this.http.put<Participation>(`${this.participationBase}/${id}/annuler`, null);
    }
}