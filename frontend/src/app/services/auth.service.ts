import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthSession, AuthUser } from '../models/auth.model';

const USERS_KEY = '9arrabi_users';
const SESSION_KEY = '9arrabi_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private sessionSubject = new BehaviorSubject<AuthSession | null>(this.readSession());
  session$ = this.sessionSubject.asObservable();

  get currentUser(): AuthSession | null {
    return this.sessionSubject.value;
  }

  get isLoggedIn(): boolean {
    return !!this.sessionSubject.value;
  }

  signup(name: string, email: string, password: string): { ok: boolean; message: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const users = this.readUsers();
    if (users.some(u => u.email === normalizedEmail)) {
      return { ok: false, message: 'Cet email est déjà utilisé.' };
    }
    const user: AuthUser = {
      id: this.makeId(),
      name: name.trim(),
      email: normalizedEmail,
      password,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    this.setSession({ id: user.id, name: user.name, email: user.email });
    return { ok: true, message: 'Compte créé avec succès.' };
  }

  login(email: string, password: string): { ok: boolean; message: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.readUsers().find(u => u.email === normalizedEmail && u.password === password);
    if (!user) {
      return { ok: false, message: 'Email ou mot de passe incorrect.' };
    }
    this.setSession({ id: user.id, name: user.name, email: user.email });
    return { ok: true, message: 'Connexion réussie.' };
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this.sessionSubject.next(null);
  }

  private setSession(session: AuthSession): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this.sessionSubject.next(session);
  }

  private readUsers(): AuthUser[] {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? (JSON.parse(raw) as AuthUser[]) : [];
    } catch {
      return [];
    }
  }

  private readSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  }

  private makeId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
}
