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
    if (saved !== null) {
      this.baseUrl = saved.replace(/\/+$/, '');
      return;
    }
    try {
      const res = await fetch('/config.json', { cache: 'no-store' });
      if (res.ok) {
        const cfg = await res.json();
        if (cfg && typeof cfg.apiBaseUrl === 'string') {
          this.baseUrl = cfg.apiBaseUrl.trim().replace(/\/+$/, '');
        }
      }
    } catch {
      // keep default
    }
  }
}
