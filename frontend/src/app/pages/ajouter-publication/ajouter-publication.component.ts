import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CATEGORIES_FORUM,
  ForumService,
  Publication
} from '../../services/forum.service';

type PublicationPayload = Omit<Publication, 'id'>;

@Component({
  selector: 'app-ajouter-publication',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-publication.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterPublicationComponent implements OnInit {
  readonly categories = CATEGORIES_FORUM;

  form: PublicationPayload = this.emptyForm();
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
    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId != null) {
      const id = Number(rawId);
      if (Number.isInteger(id) && id > 0) {
        this.editingId = id;
        this.loadPublication(id);
      }
    }
  }

  private emptyForm(): PublicationPayload {
    return {
      titre: '',
      description: '',
      categorie: CATEGORIES_FORUM[0],
      imageP: '',
      nombre_likes: 0
    };
  }

  private loadPublication(id: number): void {
    this.loading = true;
    this.clearMsg();

    this.forumService.getPublicationById(id).subscribe({
      next: (pub) => {
        this.form = {
          titre: pub.titre ?? '',
          description: pub.description ?? '',
          categorie: pub.categorie ?? CATEGORIES_FORUM[0],
          imageP: pub.imageP ?? '',
          nombre_likes: Math.max(0, Number(pub.nombre_likes ?? 0) || 0)
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.setMsg('Impossible de charger la publication.', 'error');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/forum']);
  }

  save(): void {
    const titre = this.form.titre.trim();
    if (!titre) {
      this.setMsg('Le titre est requis.', 'error');
      return;
    }

    const imageTrimmed = (this.form.imageP ?? '').trim();
    const likes = Math.max(0, Number(this.form.nombre_likes ?? 0) || 0);

    const payload: PublicationPayload = {
      titre,
      description: (this.form.description ?? '').trim(),
      categorie: (this.form.categorie ?? CATEGORIES_FORUM[0]).trim(),
      imageP: imageTrimmed || null,
      nombre_likes: likes
    };

    this.saving = true;
    this.clearMsg();

    const request$ =
        this.editingId != null
            ? this.forumService.updatePublication(this.editingId, payload)
            : this.forumService.createPublication(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/forum']);
      },
      error: (err) => {
        this.saving = false;
        const message =
            err?.error?.message || err?.error?.error || "Erreur lors de l'enregistrement.";
        this.setMsg(message, 'error');
      }
    });
  }

  private setMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }

  private clearMsg(): void {
    this.formMsg = '';
    this.formMsgType = '';
  }
}