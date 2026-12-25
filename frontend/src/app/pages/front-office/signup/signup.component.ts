import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css'
})
export class SignupComponent {
  name = '';
  email = '';
  telephone = '';
  role: 'client' | 'prestataire' = 'client';
  password = '';
  confirmPassword = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isLoggedIn) {
      this.router.navigate(['/']);
    }
  }

  async submit(): Promise<void> {
    this.error = '';
    if (!this.name.trim() || !this.email.trim() || !this.password || !this.confirmPassword) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Le mot de passe doit contenir au moins 6 caractères.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas.';
      return;
    }

    const parts = this.name.trim().split(/\s+/);
    const firstName = parts[0] ?? '';
    const lastName = parts.slice(1).join(' ');
    const normalizedEmail = this.email.trim().toLowerCase();

    this.loading = true;
    const res = await this.auth.registerInBackend({
      username: normalizedEmail,
      email: normalizedEmail,
      firstName,
      lastName,
      telephone: this.telephone.trim(),
      password: this.password,
      role: this.role,
    });

    if (!res.ok) {
      this.loading = false;
      this.error = res.message;
      return;
    }
    await this.auth.login();
  }
}