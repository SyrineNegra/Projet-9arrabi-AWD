import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ForumService } from '../../services/forum.service';
import { Publication } from '../../models/forum.model';
import {BlocAuteurComponent} from "../front-office/bloc-auteur/bloc-auteur.component";

type SortOption = 'likes_desc' | 'likes_asc' | 'titre_asc' | 'titre_desc';

@Component({
  selector: 'app-liste-publications',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, BlocAuteurComponent],
  templateUrl: './liste-publications.component.html',
  styleUrl: './liste-publications.component.css'
})
export class ListePublicationsComponent implements OnInit {
  categorie = '';
  publications: Publication[] = [];
  filteredPublications: Publication[] = [];
  searchTerm = '';
  sortBy: SortOption = 'likes_desc';
  loading = true;

  constructor(
      private route: ActivatedRoute,
      private forumService: ForumService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.categorie = params.get('categorie') ?? '';
      this.chargerPublications();
    });
  }

  private chargerPublications(): void {
    this.loading = true;
    this.forumService.getAllPublications().subscribe({
      next: (pubs) => {
        this.publications = pubs.filter(
            (p) => p.categorie?.toLowerCase() === this.categorie.toLowerCase()
        );
        this.appliquerFiltresEtTri();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.loading = false;
      }
    });
  }

  appliquerFiltresEtTri(): void {
    const q = this.searchTerm.trim().toLowerCase();
    const result = this.publications.filter(
        (p) =>
            !q ||
            p.titre?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q)
    );

    result.sort((a, b) => {
      switch (this.sortBy) {
        case 'likes_desc':
          return (b.nombre_likes ?? 0) - (a.nombre_likes ?? 0);
        case 'likes_asc':
          return (a.nombre_likes ?? 0) - (b.nombre_likes ?? 0);
        case 'titre_asc':
          return (a.titre ?? '').localeCompare(b.titre ?? '');
        case 'titre_desc':
          return (b.titre ?? '').localeCompare(a.titre ?? '');
      }
    });

    this.filteredPublications = result;
  }
}