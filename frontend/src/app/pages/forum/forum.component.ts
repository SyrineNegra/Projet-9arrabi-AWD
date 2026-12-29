import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {Commentaire, Publication} from "../../models/forum.model";
import {ForumService} from "../../services/forum.service";

export type ForumTab = 'publications' | 'commentaires';
export type AdminSortOption = 'id_desc' | 'likes_desc' | 'likes_asc' | 'titre_asc';

@Component({
  selector: 'app-forum',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forum.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class ForumComponent implements OnInit {
  activeTab: ForumTab = 'publications';

  publications: Publication[] = [];
  commentaires: Commentaire[] = [];

  filteredPublications: Publication[] = [];
  filteredCommentaires: Commentaire[] = [];

  searchPub = '';
  categorieFilter = '';
  sortPub: AdminSortOption = 'id_desc';
  searchCom = '';

  loading = true;
  error = '';
  isEmpty = false;

  selectedPublication: Publication | null = null;
  selectedCommentaire: Commentaire | null = null;

  constructor(
      private forumService: ForumService,
      private router: Router,
      private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadAllCounts();
    this.load();
  }

  private loadAllCounts(): void {
    this.forumService.getPublications().subscribe({
      next: (data) => {
        this.publications = data || [];
        this.applyPublicationFilters();
      }
    });
    this.forumService.getCommentaires().subscribe({
      next: (data) => {
        this.commentaires = data || [];
        this.applyCommentaireFilters();
      }
    });
  }

  setTab(tab: ForumTab): void {
    if (this.activeTab === tab) return;
    this.activeTab = tab;
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.isEmpty = false;

    if (this.activeTab === 'publications') {
      this.forumService.getPublications().subscribe({
        next: (data) => {
          this.publications = data || [];
          this.applyPublicationFilters();
          this.isEmpty = this.publications.length === 0;
          this.loading = false;
        },
        error: () => {
          this.error = 'Impossible de charger les publications.';
          this.loading = false;
        }
      });
      return;
    }

    this.forumService.getCommentaires().subscribe({
      next: (data) => {
        this.commentaires = data || [];
        this.applyCommentaireFilters();
        this.isEmpty = this.commentaires.length === 0;
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les commentaires.';
        this.loading = false;
      }
    });
  }

  applyPublicationFilters(): void {
    const q = this.searchPub.trim().toLowerCase();
    const list = this.publications.filter((p) => {
      const matchCat = !this.categorieFilter || p.categorie === this.categorieFilter;
      const matchQuery =
          !q ||
          p.titre?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.categorie?.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    list.sort((a, b) => {
      switch (this.sortPub) {
        case 'likes_desc':
          return (b.nombre_likes ?? 0) - (a.nombre_likes ?? 0);
        case 'likes_asc':
          return (a.nombre_likes ?? 0) - (b.nombre_likes ?? 0);
        case 'titre_asc':
          return (a.titre ?? '').localeCompare(b.titre ?? '');
        case 'id_desc':
        default:
          return (b.id ?? 0) - (a.id ?? 0);
      }
    });

    this.filteredPublications = list;
  }

  applyCommentaireFilters(): void {
    const q = this.searchCom.trim().toLowerCase();
    this.filteredCommentaires = this.commentaires.filter(
        (c) =>
            !q ||
            c.description?.toLowerCase().includes(q) ||
            String(c.publicationId ?? '').includes(q)
    );
  }

  goToAdd(): void {
    const segment = this.activeTab === 'publications' ? 'publications/ajouter' : 'commentaires/ajouter';
    this.router.navigate([segment], { relativeTo: this.route });
  }

  editPublication(pub: Publication): void {
    if (pub.id == null) return;
    this.selectedPublication = pub;
    this.router.navigate(['publications', pub.id, 'modifier'], { relativeTo: this.route });
  }

  removePublication(pub: Publication): void {
    if (pub.id == null || !confirm(`Supprimer la publication "${pub.titre}" ?`)) return;
    this.forumService.deletePublication(pub.id).subscribe({
      next: () => {
        this.publications = this.publications.filter((item) => item.id !== pub.id);
        this.applyPublicationFilters();
        this.isEmpty = this.publications.length === 0;
      },
      error: () => alert('Suppression impossible.')
    });
  }

  editCommentaire(com: Commentaire): void {
    if (com.id == null) return;
    this.selectedCommentaire = com;
    this.router.navigate(['commentaires', com.id, 'modifier'], { relativeTo: this.route });
  }

  removeCommentaire(com: Commentaire): void {
    if (com.id == null || !confirm(`Supprimer le commentaire #${com.id} ?`)) return;
    this.forumService.deleteCommentaire(com.id).subscribe({
      next: () => {
        this.commentaires = this.commentaires.filter((item) => item.id !== com.id);
        this.applyCommentaireFilters();
        this.isEmpty = this.commentaires.length === 0;
      },
      error: () => alert('Suppression impossible.')
    });
  }

  onSaved(): void {
    this.selectedPublication = null;
    this.selectedCommentaire = null;
    this.loadAllCounts();
    this.load();
  }
}