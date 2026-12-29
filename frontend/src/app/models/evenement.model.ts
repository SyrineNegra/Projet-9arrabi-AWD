export interface Evenement {
    id?: number;
    titre: string;
    description: string;
    dateDebut: string;
    dateFin: string;
    capacite: number;
    typeEvenement: string;

    localisationId?: number | null;
}

export interface Participation {
    id?: number;
    dateInscription: string;
    statut: string;
    evenement?: Evenement | { id: number } | null;
    evenementId?: number;
    // Rempli par le backend à partir du token Keycloak
    userId?: string;
    username?: string;
}