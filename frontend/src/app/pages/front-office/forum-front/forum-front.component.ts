import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {CATEGORIES_FORUM, Publication} from "../../../models/forum.model";
import {ForumService} from "../../../services/forum.service";

interface CategorieCount {
  nom: string;
  count: number;
}

@Component({
  selector: 'app-forum-front',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './forum-front.component.html',
  styleUrl: './forum-front.component.css'
})
export class ForumFrontComponent implements OnInit {
  categories: CategorieCount[] = [];
  allPublications: Publication[] = [];
  searchResults: Publication[] = [];
  searchTerm = '';
  loading = true;

  constructor(private forumService: ForumService) {}

  ngOnInit(): void {
    this.forumService.getAllPublications().subscribe({
      next: (pubs) => {
        this.allPublications = pubs;
        this.calculerCompteurs(pubs);
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement publications:', err);
        this.loading = false;
      }
    });
  }

  private calculerCompteurs(pubs: Publication[]): void {
    this.categories = CATEGORIES_FORUM.map((cat) => ({
      nom: cat,
      count: pubs.filter((p) => p.categorie?.toLowerCase() === cat.toLowerCase()).length
    }));
  }

  onSearch(): void {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) {
      this.searchResults = [];
      return;
    }
    this.searchResults = this.allPublications.filter(
        (p) =>
            p.titre?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.categorie?.toLowerCase().includes(q)
    );
  }
}