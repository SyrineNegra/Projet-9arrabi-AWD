import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import Keycloak from 'keycloak-js';
import { AuthSession } from '../models/auth.model';
import { Router } from '@angular/router';

export interface RegisterPayload {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  telephone?: string;
  password: string;
  role: 'client' | 'prestataire';
}

interface KeycloakTokenResponse {
  access_token: string;
  id_token?: string;
  refresh_token?: string | null;
  expires_in: number;
  refresh_expires_in?: number;
}

interface KeycloakTokenClaims {
  sub?: string;
  email?: string;
  preferred_username?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  realm_access?: { roles?: string[] };
  resource_access?: Record<string, { roles?: string[] }>;
}

const KEYCLOAK_URL = 'http://localhost:8180';
const KEYCLOAK_REALM = '9arrabi_Realm';
const KEYCLOAK_CLIENT_ID = '9arrabi-web'; // même clientId que dans app.config.ts
const TOKEN_STORAGE_KEY = '9arrabi_kc_tokens';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly keycloak = inject(Keycloak);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly sessionSubject = new BehaviorSubject<AuthSession | null>(
      this.readInitialSession()
  );
  readonly session$ = this.sessionSubject.asObservable();

  private isLoggingOut = false;
  private refreshPromise: Promise<boolean> | null = null;

  get currentUser(): AuthSession | null {
    return this.sessionSubject.value;
  }

  get username(): string {
    const token = this.getAccessToken();
    if (!token) return this.currentUser?.email ?? '';
    const claims = this.decodeJwt(token);
    return claims?.preferred_username ?? claims?.email ?? this.currentUser?.email ?? '';
  }

  get isLoggedIn(): boolean {
    return !!this.sessionSubject.value;
  }

  get roles(): string[] {
    const token = this.getAccessToken();
    if (!token) return [];
    const claims = this.decodeJwt(token);
    if (!claims) return [];

    const realmRoles = claims.realm_access?.roles ?? [];
    const clientRoles = claims.resource_access?.[KEYCLOAK_CLIENT_ID]?.roles ?? [];
    return [...realmRoles, ...clientRoles].map(r => r.toLowerCase());
  }

  get isAdmin(): boolean {
    return this.roles.includes('admin');
  }

  get isPrestataire(): boolean {
    if (this.roles.includes('prestataire')) {
      return true;
    }
    const token = this.getAccessToken();
    if (!token) return false;
    const claims = this.decodeJwt(token);
    return Object.values(claims?.resource_access ?? {}).some(client =>
        (client.roles ?? []).some(r => r.toLowerCase() === 'prestataire')
    );
  }

  hasClientRole(clientId: string, role: string): boolean {
    const token = this.getAccessToken();
    if (!token) return false;
    const claims = this.decodeJwt(token);
    const clientRoles = claims?.resource_access?.[clientId]?.roles ?? [];
    return clientRoles.map(r => r.toLowerCase()).includes(role.toLowerCase());
  }

  async registerInBackend(payload: RegisterPayload): Promise<{ ok: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
          this.http.post<{ message?: string }>('/auth/register', payload)
      );
      return { ok: true, message: res?.message || 'Compte créé avec succès !' };
    } catch (err) {
      const httpErr = err as HttpErrorResponse;
      return {
        ok: false,
        message: httpErr.error?.message || 'Erreur lors de la création du compte.',
      };
    }
  }

  /** Connexion directe via formulaire (Keycloak Direct Access Grants). */
  async loginWithCredentials(
      identifier: string,
      password: string
  ): Promise<{ ok: boolean; message: string }> {
    const url = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`;

    const body = new HttpParams()
        .set('grant_type', 'password')
        .set('client_id', KEYCLOAK_CLIENT_ID)
        .set('username', identifier.trim())
        .set('password', password)
        .set('scope', 'openid profile email');

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });

    try {
      const tokens = await firstValueFrom(
          this.http.post<KeycloakTokenResponse>(url, body.toString(), { headers })
      );

      sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));

      const claims = this.decodeJwt(tokens.id_token ?? tokens.access_token);
      const session = this.claimsToSession(claims);
      if (!session) {
        return { ok: false, message: 'Token Keycloak invalide.' };
      }

      this.sessionSubject.next(session);
      return { ok: true, message: 'Connexion réussie.' };
    } catch (err) {
      const httpErr = err as HttpErrorResponse;
      if (httpErr.status === 401 || httpErr.status === 400) {
        const desc = httpErr.error?.error_description as string | undefined;
        if (desc?.toLowerCase().includes('disabled')) {
          return { ok: false, message: 'Ce compte est désactivé.' };
        }
        return { ok: false, message: 'Identifiants incorrects ou compte inexistant.' };
      }
      return {
        ok: false,
        message: 'Impossible de contacter Keycloak pour la connexion.',
      };
    }
  }

  /** Fallback redirection SSO Keycloak si besoin. */
  async login(redirectUri?: string): Promise<void> {
    await this.keycloak.login({
      redirectUri: redirectUri ?? window.location.origin,
    });
  }

  getAccessToken(): string | null {
    if (this.keycloak.authenticated && this.keycloak.token) {
      return this.keycloak.token;
    }
    const stored = this.readStoredTokens();
    return stored?.access_token ?? null;
  }

  async logout(redirectUri?: string): Promise<void> {
    const stored = this.readStoredTokens();
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    this.sessionSubject.next(null);

    if (this.keycloak.authenticated) {
      await this.keycloak.logout({
        redirectUri: redirectUri ?? window.location.origin,
      });
      return;
    }

    const refreshToken = stored?.refresh_token;
    if (refreshToken) {
      const logoutUrl = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/logout`;
      const body = new HttpParams()
          .set('client_id', KEYCLOAK_CLIENT_ID)
          .set('refresh_token', refreshToken);
      const headers = new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      });
      await firstValueFrom(this.http.post(logoutUrl, body.toString(), { headers })).catch(() => {});
    }
  }

  /** Vérifie si le JWT courant est présent et non expiré (avec marge en secondes). */
  isTokenExpired(token: string | null, skewSeconds = 15): boolean {
    if (!token) return true;
    const payload = this.decodeJwtRaw(token);
    if (!payload?.exp) return true;
    const nowSeconds = Math.floor(Date.now() / 1000);
    return payload.exp <= nowSeconds + skewSeconds;
  }

  /** Vérifie la session actuelle : tente un refresh si expiré, sinon retourne false. */
  async ensureValidSession(): Promise<boolean> {
    if (this.isLoggingOut) return false;

    // Cas Keycloak SSO actif
    if (this.keycloak.authenticated) {
      try {
        const refreshed = await this.keycloak.updateToken(20);
        if (refreshed && this.keycloak.token) {
          this.syncSessionFromKeycloak();
        }
        return !this.isTokenExpired(this.keycloak.token ?? null, 0);
      } catch {
        await this.forceLogoutToLogin();
        return false;
      }
    }

    // Cas connexion formulaire (sessionStorage)
    const stored = this.readStoredTokens();
    if (!stored?.access_token) {
      return false;
    }

    if (!this.isTokenExpired(stored.access_token, 15)) {
      return true;
    }

    if (!stored.refresh_token) {
      await this.forceLogoutToLogin();
      return false;
    }

    return this.refreshAccessToken();
  }

  /** Rafraîchit le token via Keycloak ; retourne false si le refresh_token est invalide/expiré. */
  async refreshAccessToken(): Promise<boolean> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const stored = this.readStoredTokens();
    const refreshToken = stored?.refresh_token;
    if (!refreshToken) {
      return false;
    }

    this.refreshPromise = (async () => {
      const url = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`;
      const body = new HttpParams()
          .set('grant_type', 'refresh_token')
          .set('client_id', KEYCLOAK_CLIENT_ID)
          .set('refresh_token', refreshToken);

      const headers = new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      });

      try {
        const tokens = await firstValueFrom(
            this.http.post<KeycloakTokenResponse>(url, body.toString(), { headers })
        );

        const updatedTokens: KeycloakTokenResponse = {
          ...tokens,
          refresh_token: tokens.refresh_token ?? refreshToken,
        };

        sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(updatedTokens));
        const claims = this.decodeJwt(updatedTokens.id_token ?? updatedTokens.access_token);
        this.sessionSubject.next(this.claimsToSession(claims));
        return true;
      } catch {
        return false;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  /** Nettoie la session locale, tente le logout Keycloak sans bloquer, et redirige vers /login. */
  async forceLogoutToLogin(redirectToLogin = true): Promise<void> {
    if (this.isLoggingOut) return;
    this.isLoggingOut = true;

    try {
      const stored = this.readStoredTokens();
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      this.sessionSubject.next(null);

      const refreshToken = stored?.refresh_token;
      if (refreshToken) {
        const logoutUrl = `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/logout`;
        const body = new HttpParams()
            .set('client_id', KEYCLOAK_CLIENT_ID)
            .set('refresh_token', refreshToken);
        const headers = new HttpHeaders({
          'Content-Type': 'application/x-www-form-urlencoded',
        });
        await firstValueFrom(this.http.post(logoutUrl, body.toString(), { headers })).catch(() => {});
      }

      if (redirectToLogin) {
        await this.router.navigate(['/login']);
      }
    } finally {
      this.isLoggingOut = false;
    }
  }

  private readInitialSession(): AuthSession | null {
    if (this.keycloak.authenticated) {
      const claims = (this.keycloak.idTokenParsed ?? this.keycloak.tokenParsed) as
          | KeycloakTokenClaims
          | undefined;
      return this.claimsToSession(claims);
    }

    const stored = this.readStoredTokens();
    if (!stored?.access_token) {
      return null;
    }
    const claims = this.decodeJwt(stored.id_token ?? stored.access_token);
    return this.claimsToSession(claims);
  }

  private readStoredTokens(): KeycloakTokenResponse | null {
    try {
      const raw = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as KeycloakTokenResponse) : null;
    } catch {
      return null;
    }
  }

  private decodeJwt(token: string): KeycloakTokenClaims | undefined {
    return this.decodeJwtRaw(token);
  }

  private decodeJwtRaw(token: string): (KeycloakTokenClaims & { exp?: number }) | undefined {
    try {
      const payload = token.split('.')[1];
      if (!payload) return undefined;
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
          atob(base64)
              .split('')
              .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
      );
      return JSON.parse(json);
    } catch {
      return undefined;
    }
  }

  private claimsToSession(claims?: KeycloakTokenClaims): AuthSession | null {
    if (!claims?.sub) return null;
    const fullName =
        claims.name ??
        ([claims.given_name, claims.family_name].filter(Boolean).join(' ') ||
            claims.preferred_username ||
            claims.email ||
            '');
    return {
      id: claims.sub,
      name: fullName,
      email: claims.email ?? '',
    };
  }

  private syncSessionFromKeycloak(): void {
    const claims = (this.keycloak.idTokenParsed ?? this.keycloak.tokenParsed) as
        | KeycloakTokenClaims
        | undefined;
    this.sessionSubject.next(this.claimsToSession(claims));
  }


}