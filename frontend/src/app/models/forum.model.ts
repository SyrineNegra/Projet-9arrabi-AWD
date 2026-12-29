export interface Publication {
    id: number;
    titre: string;
    description: string;
    imageP?: string | null;
    categorie: string;
    nombre_likes: number;
}

export interface Commentaire {
    id?: number;
    description: string;
    image?: string | null;
    publicationId: number | null;
}

export const CATEGORIES_FORUM = [
    'Introduction',
    'Discussion Générale',
    'Nouveautés',
    'Questions et Reponses',
    'Avis',
    'Autre'
] as const;