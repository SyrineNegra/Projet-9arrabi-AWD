import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Commentaire, ForumService, Publication } from '../../services/forum.service';

@Component({
  selector: 'app-ajouter-commentaire',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-commentaire.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterCommentaireComponent implements OnInit {
  form: Commentaire = this.emptyForm();
  publications: Publication[] = [];
  editingId: number | null = null;
  loading = false;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private forumService: ForumService
  ) {}

  ngOnInit(): void {
    this.loadPublications();

    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId != null) {
      const id = Number(rawId);
      if (!Number.isNaN(id)) {
        this.editingId = id;
        this.loadCommentaire(id);
      }
    }
  }

  private emptyForm(): Commentaire {
    return {
      description: '',
      image: '',
      publicationId: null
    };
  }

  private loadPublications(): void {
    this.forumService.getPublications().subscribe({
      next: (pubs) => {
        this.publications = pubs || [];
      },
      error: () => {
        // Garde le sélecteur utilisable même si le chargement échoue
      }
    });
  }

  private loadCommentaire(id: number): void {
    this.loading = true;
    this.forumService.getCommentaire(id).subscribe({
      next: (com) => {
        this.form = {
          id: com.id,
          description: com.description ?? '',
          image: com.image ?? '',
          publicationId: com.publicationId ?? null
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showMsg('Impossible de charger le commentaire.', 'error');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/forum']);
  }

  save(): void {
    if (!this.form.description.trim()) {
      this.showMsg('La description est requise.', 'error');
      return;
    }

    const imageTrimmed = (this.form.image ?? '').trim();
    const rawPubId = this.form.publicationId;
    const parsedPubId =
        rawPubId === null || rawPubId === undefined || String(rawPubId) === ''
            ? null
            : Number(rawPubId);

    const payload: Commentaire = {
      description: this.form.description.trim(),
      image: imageTrimmed ? imageTrimmed : null,
      publicationId: parsedPubId != null && !Number.isNaN(parsedPubId) ? parsedPubId : null
    };

    this.saving = true;
    const req$ =
        this.editingId != null
            ? this.forumService.updateCommentaire(this.editingId, payload)
            : this.forumService.createCommentaire(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/forum']);
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}