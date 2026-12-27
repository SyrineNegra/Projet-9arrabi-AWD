import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrestationService } from '../../services/prestation.service';
import {KeycloakUser} from "../../models/user.model";

@Component({
  selector: 'app-liste-utilisateurs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './liste-utilisateurs.component.html',
  styleUrl: '../../shared/tablestyle.css'
})
export class ListeUtilisateursComponent implements OnInit {
  users: KeycloakUser[] = [];
  loading = true;
  error = '';
  search = '';
  roleFilter = '';

  constructor(private prestationService: PrestationService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = '';

    this.prestationService.getKeycloakUsers(this.roleFilter || undefined).subscribe({
      next: (items) => {
        this.users = items || [];
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error =
            err?.status === 403
                ? 'Accès réservé aux administrateurs.'
                : err?.error?.message || 'Impossible de charger les utilisateurs Keycloak.';
      }
    });
  }

  onRoleChange(): void {
    this.loadUsers();
  }

  get filteredUsers(): KeycloakUser[] {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.users;

    return this.users.filter((u) =>
        [u.nom, u.prenom, u.email, u.telephone, u.username, ...(u.roles || [])]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))
    );
  }
}