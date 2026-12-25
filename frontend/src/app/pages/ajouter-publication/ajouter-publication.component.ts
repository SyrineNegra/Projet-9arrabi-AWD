import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ForumService, Publication } from '../../services/forum.service';

@Component({
  selector: 'app-ajouter-publication',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ajouter-publication.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class AjouterPublicationComponent implements OnInit {
  form: Publication = this.emptyForm();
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
      if (!Number.isNaN(id)) {
        this.editingId = id;
        this.loadPublication(id);
      }
    }
  }

  private emptyForm(): Publication {
    return {
      titre: '',
      description: '',
      categorie: '',
      imageP: '',
      nombre_likes: 0
    };
  }

  private loadPublication(id: number): void {
    this.loading = true;
    this.forumService.getPublication(id).subscribe({
      next: (pub) => {
        this.form = {
          id: pub.id,
          titre: pub.titre ?? '',
          description: pub.description ?? '',
          categorie: pub.categorie ?? '',
          imageP: pub.imageP ?? '',
          nombre_likes: pub.nombre_likes ?? 0
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showMsg('Impossible de charger la publication.', 'error');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/forum']);
  }

  save(): void {
    if (!this.form.titre.trim()) {
      this.showMsg('Le titre est requis.', 'error');
      return;
    }

    const imageTrimmed = (this.form.imageP ?? '').trim();
    const payload: Publication = {
      titre: this.form.titre.trim(),
      description: (this.form.description ?? '').trim(),
      categorie: (this.form.categorie ?? '').trim(),
      imageP: imageTrimmed ? imageTrimmed : null,
      nombre_likes: Number(this.form.nombre_likes ?? 0)
    };

    this.saving = true;
    const req$ = this.editingId != null
        ? this.forumService.updatePublication(this.editingId, payload)
        : this.forumService.createPublication(payload);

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