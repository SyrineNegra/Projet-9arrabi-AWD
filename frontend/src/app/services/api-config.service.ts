import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  private baseUrl = '';

  get apiBaseUrl(): string {
    return this.baseUrl;
  }

  set apiBaseUrl(value: string) {
    this.baseUrl = value.replace(/\/+$/, '');
    localStorage.setItem('apiBaseUrl', this.baseUrl);
  }

  async load(): Promise<void> {
    const saved = localStorage.getItem('apiBaseUrl');
    if (saved !== null && saved !== '') {
      // Ignore misconfigured values that point to a microservice instead of the gateway
      if (saved.includes(':8091')) {
        localStorage.removeItem('apiBaseUrl');
        this.baseUrl = '';
        return;
      }
      this.baseUrl = saved.replace(/\/+$/, '');
      return;
    }
    this.baseUrl = '';
  }
}
