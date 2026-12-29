import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Evenement } from '../../../models/evenement.model';
import { EvenementService } from '../../../services/evenement.service';

@Component({
    selector: 'app-evenement-front',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './evenement-front.component.html',
    styleUrl: './evenement-front.component.css'
})
export class EvenementFrontComponent implements OnInit {
    evenements: Evenement[] = [];
    loading = true;
    error = '';
    isEmpty = false;

    form: Evenement = this.emptyForm();
    editingId: number | null = null;
    saving = false;
    formMsg = '';
    formMsgType: 'success' | 'error' | '' = '';

    // --- Recherche / filtre / tri (côté navigateur) ---
    motCle = '';
    typeFiltre = '';
    tri = 'dateDebut-asc';

    readonly types = ['CONFERENCE', 'ATELIER', 'FORMATION', 'AUTRE'];

    readonly optionsTri = [
        { valeur: 'dateDebut-asc', libelle: 'Date de début (plus proche)' },
        { valeur: 'dateDebut-desc', libelle: 'Date de début (plus lointaine)' },
        { valeur: 'titre-asc', libelle: 'Titre (A → Z)' },
        { valeur: 'titre-desc', libelle: 'Titre (Z → A)' },
        { valeur: 'capacite-desc', libelle: 'Capacité (plus grande)' },
        { valeur: 'capacite-asc', libelle: 'Capacité (plus petite)' }
    ];

    constructor(private evenementService: EvenementService, private router: Router) {}

    ngOnInit(): void {
        this.load();
    }

    private emptyForm(): Evenement {
        const nowIso = new Date().toISOString();
        return {
            titre: '',
            description: '',
            capacite: 0,
            typeEvenement: '',
            dateDebut: nowIso,
            dateFin: nowIso
        };
    }

    private toIsoString(value: Date | string | null | undefined): string {
        if (!value) return new Date().toISOString();
        const parsed = value instanceof Date ? value : new Date(value);
        return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
    }

    getDuration(e: Evenement): string {
        const start = new Date(e.dateDebut).getTime();
        const end = new Date(e.dateFin).getTime();
        if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
            return '0 min';
        }

        const totalMinutes = Math.round((end - start) / 60000);
        const days = Math.floor(totalMinutes / (60 * 24));
        const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
        const minutes = totalMinutes % 60;

        const parts: string[] = [];
        if (days > 0) parts.push(`${days}j`);
        if (hours > 0) parts.push(`${hours}h`);
        if (minutes > 0 || parts.length === 0) parts.push(`${minutes}min`);
        return parts.join(' ');
    }

    load(): void {
        this.loading = true;
        this.error = '';
        this.evenementService.listEvenements().subscribe({
            next: (data) => {
                this.evenements = data || [];
                this.isEmpty = this.evenements.length === 0;
                this.loading = false;
            },
            error: () => {
                this.error = 'Impossible de charger les événements.';
                this.loading = false;
            }
        });
    }

    // Liste affichée : on filtre puis on trie une copie, sans modifier la liste chargée
    get evenementsAffiches(): Evenement[] {
        const motCle = this.normaliser(this.motCle);

        const filtres = this.evenements.filter((e) => {
            const correspondMotCle =
                !motCle ||
                this.normaliser(e.titre).includes(motCle) ||
                this.normaliser(e.description).includes(motCle);
            const correspondType = !this.typeFiltre || e.typeEvenement === this.typeFiltre;
            return correspondMotCle && correspondType;
        });

        const [champ, ordre] = this.tri.split('-');
        const sens = ordre === 'desc' ? -1 : 1;

        return [...filtres].sort((a, b) => {
            let comparaison = 0;
            if (champ === 'titre') {
                comparaison = (a.titre ?? '').localeCompare(b.titre ?? '', 'fr', { sensitivity: 'base' });
            } else if (champ === 'capacite') {
                comparaison = (a.capacite ?? 0) - (b.capacite ?? 0);
            } else {
                comparaison = this.temps(a.dateDebut) - this.temps(b.dateDebut);
            }
            return comparaison * sens;
        });
    }

    reinitialiserRecherche(): void {
        this.motCle = '';
        this.typeFiltre = '';
        this.tri = 'dateDebut-asc';
    }

    // Minuscules et sans accents : "Conférence" est trouvé en tapant "conference"
    private normaliser(valeur: string | null | undefined): string {
        return (valeur ?? '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
    }

    private temps(date: string | null | undefined): number {
        const t = date ? new Date(date).getTime() : NaN;
        return Number.isNaN(t) ? 0 : t;
    }

    edit(e: Evenement): void {
        this.editingId = e.id ?? null;
        this.form = {
            id: e.id,
            titre: e.titre ?? '',
            description: e.description ?? '',
            capacite: e.capacite ?? 0,
            typeEvenement: e.typeEvenement ?? '',
            dateDebut: this.toIsoString(e.dateDebut),
            dateFin: this.toIsoString(e.dateFin)
        };
        this.formMsg = '';
        this.formMsgType = '';
    }

    resetForm(): void {
        this.editingId = null;
        this.form = this.emptyForm();
        this.formMsg = '';
        this.formMsgType = '';
    }

    save(): void {
        if (!this.form.titre?.trim()) {
            this.showMsg('Le titre est requis.', 'error');
            return;
        }

        const dateDebutIso = this.toIsoString(this.form.dateDebut);
        const dateFinIso = this.toIsoString(this.form.dateFin);
        if (new Date(dateFinIso) < new Date(dateDebutIso)) {
            this.showMsg('La date de fin doit être postérieure ou égale à la date de début.', 'error');
            return;
        }

        const payload: Evenement = {
            titre: this.form.titre.trim(),
            description: (this.form.description ?? '').trim(),
            capacite: Number(this.form.capacite) || 0,
            typeEvenement: (this.form.typeEvenement ?? '').trim(),
            dateDebut: dateDebutIso,
            dateFin: dateFinIso
        };

        this.saving = true;
        const req = this.editingId != null
            ? this.evenementService.updateEvenement(this.editingId, payload)
            : this.evenementService.createEvenement(payload);

        req.subscribe({
            next: () => {
                this.saving = false;
                this.showMsg(
                    this.editingId != null ? 'Événement modifié.' : 'Événement ajouté.',
                    'success'
                );
                this.resetForm();
                this.load();
            },
            error: (err) => {
                this.saving = false;
                this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
            }
        });
    }

    remove(e: Evenement): void {
        if (e.id == null || !confirm(`Supprimer "${e.titre}" ?`)) return;
        this.evenementService.deleteEvenement(e.id).subscribe({
            next: () => {
                if (this.editingId === e.id) this.resetForm();
                this.load();
            },
            error: () => alert('Suppression impossible.')
        });
    }

    // Le bouton "Rejoindre" ouvre la page de détails, où se trouve le bouton "Participer"
    joinEvent(e: Evenement, event: MouseEvent): void {
        event.preventDefault();
        event.stopPropagation();
        if (e.id != null) {
            this.router.navigate(['/evenement', e.id]);
        }
    }

    private showMsg(msg: string, type: 'success' | 'error'): void {
        this.formMsg = msg;
        this.formMsgType = type;
    }
}