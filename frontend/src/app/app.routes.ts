import { Routes } from '@angular/router';
import { FrontOfficeShellComponent } from './pages/front-office-shell/front-office-shell.component';
import { AdminShellComponent } from './pages/admin-shell/admin-shell.component';
import { HomeComponent } from './pages/front-office/home/home.component';
import { AboutComponent } from './pages/front-office/about/about.component';
import { ClientLocationsComponent } from './pages/front-office/client-locations/client-locations.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { LocalisationComponent } from './pages/localisation/localisation.component';
import { PlaceholderComponent } from './pages/placeholder/placeholder.component';
import { ProduitComponent } from './pages/produit/produit.component';
import { ProduitFrontComponent } from './pages/front-office/produit-front/produit-front.component';
import { EvenementComponent } from './pages/evenement/evenement.component';
import { EvenementFrontComponent } from './pages/front-office/evenement-front/evenement-front.component';
import { EvenementDetailsComponent } from './pages/front-office/evenement-details/evenement-details.component';
import { PromotionComponent } from './pages/promotion/promotion.component';
import { ReservationComponent } from './pages/reservation/reservation.component';
import { PublicationComponent } from './pages/publication/publication.component';
import {PrestationComponent} from "./pages/prestation/prestation.component";
import {PrestationFrontComponent} from "./pages/front-office/prestation-front/prestation-front.component";
import {PromotionFrontComponent} from "./pages/front-office/promotion-front/promotion-front.component";
import {AjouterProduitComponent} from "./pages/ajouter-produit/ajouter-produit.component";
import { LoginComponent } from './pages/front-office/login/login.component';
import { SignupComponent } from './pages/front-office/signup/signup.component';
import {adminGuard} from "./admin.guard";
import {ForumComponent} from "./pages/forum/forum.component";
import {AjouterPublicationComponent} from "./pages/ajouter-publication/ajouter-publication.component";
import {AjouterCommentaireComponent} from "./pages/ajouter-commentaire/ajouter-commentaire.component";
import {AjouterCommandeComponent} from "./pages/ajouter-commande/ajouter-commande.component";
import {AjouterEvenementComponent} from "./pages/ajouter-evenement/ajouter-evenement.component";
import {AjouterParticipationComponent} from "./pages/ajouter-participation/ajouter-participation.component";
import {AjouterCreneauComponent} from "./pages/ajouter-creneau/ajouter-creneau.component";
import {AjouterReservationComponent} from "./pages/ajouter-reservation/ajouter-reservation.component";
import {AjouterPromotionComponent} from "./pages/ajouter-promotion/ajouter-promotion.component";
import {AjouterPrestationComponent} from "./pages/ajouter-prestation/ajouter-prestation.component";
import {AjouterDevisComponent} from "./pages/ajouter-devis/ajouter-devis.component";
import {ListeUtilisateursComponent} from "./pages/liste-utilisateurs/liste-utilisateurs.component";
import {DetailsPublicationComponent} from "./pages/details-publication/details-publication.component";
import {ForumFrontComponent} from "./pages/front-office/forum-front/forum-front.component";
import {ListePublicationsComponent} from "./pages/liste-publications/liste-publications.component";
import {CommanderProduitComponent} from "./pages/front-office/commander-produit/commander-produit.component";

const moduleData = [
    { path: 'reservation', name: 'Réservation', icon: 'bi-bookmark-check-fill', description: 'Créneaux et réservations des services. Cette page sera bientôt disponible.', title: '9arrabi - Réservation' },
];

const adminModulePaths = new Set(['prestation', 'promotion', 'reservation', 'publication']);

export const routes: Routes = [
    {
        path: '',
        component: FrontOfficeShellComponent,
        children: [
            { path: '', pathMatch: 'full', component: HomeComponent, title: '9arrabi - Accueil' },
            { path: 'about', component: AboutComponent, title: '9arrabi - À propos' },
            { path: 'login', component: LoginComponent, title: '9arrabi - Connexion' },
            { path: 'signup', component: SignupComponent, title: '9arrabi - Inscription' },
            { path: 'produit', component: ProduitFrontComponent, title: 'Produits' },
            { path: 'produit', component: ProduitComponent, title: '9arrabi - Produits' },
            { path: 'produits', component: ProduitFrontComponent },
            { path: 'commander', component: CommanderProduitComponent },
            { path: 'prestation', component: PrestationFrontComponent, title: 'service' },
            { path: 'prestation/ajouter', component: AjouterPrestationComponent, title: 'Publier une prestation' },
            { path: 'prestation/:id/modifier', component: AjouterPrestationComponent, title: 'Modifier une prestation' },
            { path: 'promotion', component: PromotionFrontComponent, title: 'Promotion' },
            { path: 'evenement', component: EvenementFrontComponent, title: 'Evenements' },
            { path: 'evenement/:id', component: EvenementDetailsComponent, title: "Détails de l'événement" },
            { path: 'locations', component: ClientLocationsComponent, title: 'Localisations' },
            { path: 'forum', component: ForumFrontComponent },
            { path: 'forum/categorie/:categorie', component: ListePublicationsComponent },
            { path: 'forum/publication/:id', component: DetailsPublicationComponent },
            ...moduleData.map(m => ({
                path: m.path,
                component: PlaceholderComponent,
                data: { name: m.name, icon: m.icon, description: m.description, backRoute: '/', backLabel: "Retour à l'accueil" },
                title: m.title
            }))
        ]
    },
    {
        path: 'admin',
        component: AdminShellComponent,
        children: [
            { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
            { path: 'dashboard', component: DashboardComponent, title: 'Dashboard' },
            { path: 'utilisateurs', component: ListeUtilisateursComponent, title: 'Utilisateurs' },
            { path: 'produit', component: ProduitComponent, title: 'Produits' },
            { path: 'produit/ajouter', component: AjouterProduitComponent, title: 'Ajouter un produit' },
            { path: 'produit/:id/modifier', component: AjouterProduitComponent, title: 'Modifier un produit' },
            { path: 'produit/commandes/ajouter', component: AjouterCommandeComponent, title: 'Ajouter une commande' },
            { path: 'produit/commandes/:id/modifier', component: AjouterCommandeComponent, title: 'Modifier une commande' },
            { path: 'evenement', component: EvenementComponent, title: 'Evenements' },
            { path: 'evenement/ajouter', component: AjouterEvenementComponent, title: 'Ajouter un événement' },
            { path: 'evenement/:id/modifier', component: AjouterEvenementComponent, title: 'Modifier un événement' },
            { path: 'evenement/participations/ajouter', component: AjouterParticipationComponent, title: 'Ajouter une participation' },
            { path: 'localisation', component: LocalisationComponent, title: 'Localisation' },
            { path: 'prestation', component: PrestationComponent, title: 'Prestations' },
            { path: 'prestation', component: PrestationComponent, title: 'Prestations' },
            { path: 'prestation/ajouter', component: AjouterPrestationComponent, title: 'Ajouter une prestation' },
            { path: 'prestation/:id/modifier', component: AjouterPrestationComponent, title: 'Modifier une prestation' },
            { path: 'prestation/devis/ajouter', component: AjouterDevisComponent, title: 'Ajouter un devis' },
            { path: 'prestation/devis/:id/modifier', component: AjouterDevisComponent, title: 'Modifier un devis' },
            { path: 'promotion', component: PromotionComponent, title: 'Promotions' },
            { path: 'promotion/ajouter', component: AjouterPromotionComponent, title: 'Ajouter une promotion' },
            { path: 'promotion/:id/modifier', component: AjouterPromotionComponent, title: 'Modifier une promotion' },
            { path: 'reservation', component: ReservationComponent, title: 'Réservations' },
            { path: 'reservation', component: ReservationComponent },
            { path: 'reservation/ajouter', component: AjouterReservationComponent },
            { path: 'reservation/creneaux/ajouter', component: AjouterCreneauComponent },
            { path: 'publication', component: PublicationComponent, title: 'Publications' },
            { path: 'forum', component: ForumComponent, title: 'Forum' },
            { path: 'forum/publications/ajouter', component: AjouterPublicationComponent, title: 'Ajouter une publication' },
            { path: 'forum/publications/:id/modifier', component: AjouterPublicationComponent, title: 'Modifier une publication' },
            { path: 'forum/commentaires/ajouter', component: AjouterCommentaireComponent, title: 'Ajouter un commentaire' },
            { path: 'forum/commentaires/:id/modifier', component: AjouterCommentaireComponent, title: 'Modifier un commentaire' },
            ...moduleData
                .filter(m => !adminModulePaths.has(m.path))
                .map(m => ({
                    path: m.path,
                    component: PlaceholderComponent,
                    data: { name: m.name, icon: m.icon, description: m.description, backRoute: '/admin/dashboard', backLabel: 'Retour au dashboard' },
                    title: m.title
                }))
        ]
    },
    { path: 'dashboard', pathMatch: 'full', redirectTo: 'admin/dashboard' },
    { path: 'localisation', pathMatch: 'full', redirectTo: 'admin/localisation' },
    {
        path: 'admin/dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [adminGuard],
    },
    { path: '**', redirectTo: '' }

];