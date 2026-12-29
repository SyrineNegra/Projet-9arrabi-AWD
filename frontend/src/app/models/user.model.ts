export interface KeycloakUser {
    id: string;
    username: string;
    nom: string;
    prenom: string;
    telephone: string;
    email: string;
    roles: string[];
    enabled: boolean;
}