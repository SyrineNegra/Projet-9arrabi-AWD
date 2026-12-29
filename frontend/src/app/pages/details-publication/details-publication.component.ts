import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ForumService } from '../../services/forum.service';
import { Commentaire, Publication } from '../../models/forum.model';
import {BlocAuteurComponent} from "../front-office/bloc-auteur/bloc-auteur.component";

@Component({
  selector: 'app-details-publication',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, BlocAuteurComponent],
  templateUrl: './details-publication.component.html',
  styleUrl: './details-publication.component.css'
})
export class DetailsPublicationComponent implements OnInit {
  publication: Publication | null = null;
  commentaires: Commentaire[] = [];
  nouveauCommentaire = '';
  erreurCommentaire = '';
  liking = false;
  loading = true;

  constructor(
      private route: ActivatedRoute,
      private forumService: ForumService
  ) {}

  ngOnInit(): void {
    const idParam = Number(this.route.snapshot.paramMap.get('id'));
    if (!idParam) {
      this.loading = false;
      return;
    }

    this.forumService.getPublicationById(idParam).subscribe({
      next: (pub) => {
        this.publication = pub;
        this.chargerCommentaires(pub.id);
        this.loading = false;
      },
      error: (err) => {
        console.error('Publication introuvable:', err);
        this.loading = false;
      }
    });
  }

  private chargerCommentaires(publicationId: number): void {
    this.forumService.getCommentairesByPublication(publicationId).subscribe({
      next: (coms) => (this.commentaires = coms),
      error: (err) => console.error('Erreur chargement commentaires:', err)
    });
  }

  likerPublication(): void {
    if (!this.publication || this.liking) return;

    this.liking = true;
    const nouveauxLikes = (this.publication.nombre_likes ?? 0) + 1;

    this.forumService
        .updatePublication(this.publication.id, { nombre_likes: nouveauxLikes })
        .subscribe({
          next: (updatedPub) => {
            this.publication = updatedPub;
            this.liking = false;
          },
          error: (err) => {
            console.error('Erreur lors du like:', err);
            this.liking = false;
          }
        });
  }

  ajouterCommentaire(): void {
    if (!this.publication || !this.nouveauCommentaire.trim()) return;

    this.erreurCommentaire = '';
    this.forumService
        .createCommentaire({
          description: this.nouveauCommentaire.trim(),
          publicationId: this.publication.id
        })
        .subscribe({
          next: (com) => {
            this.commentaires.push(com);
            this.nouveauCommentaire = '';
          },
          error: (err) => {
            this.erreurCommentaire = err?.error?.message || "Erreur lors de l'envoi.";
          }
        });
  }
}