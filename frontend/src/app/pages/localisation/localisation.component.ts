import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { of, Observable } from 'rxjs';
import { LocalisationService, LocalisationPage } from '../../services/localisation.service';
import { Localisation } from '../../models/localisation.model';

declare const L: any;

@Component({
  selector: 'app-localisation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './localisation.component.html',
  styleUrl: './localisation.component.css'
})
export class LocalisationComponent implements OnInit, AfterViewInit {
  localisations: Localisation[] = [];
  loading = true;
  error = '';

  form: Localisation = { adresse: '', latitude: 36.8065, longitude: 10.1815 };
  editingId: number | null = null;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';
  pendingPick = false;

  // Search, pagination, tri
  search = '';
  page = 0;
  size = 10;
  sort = 'id,asc';
  totalElements = 0;
  totalPages = 0;

  private map: any;
  private markersLayer: any;
  private pendingMarker: any;

  constructor(private locService: LocalisationService, private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.renderMarkers();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.locService.list(this.search || undefined, this.page, this.size, this.sort).subscribe({
      next: (data) => {
        this.localisations = data.content || [];
        this.totalElements = data.totalElements ?? 0;
        this.totalPages = data.totalPages ?? 0;
        this.loading = false;
        this.renderMarkers();
      },
      error: () => {
        this.error = "Impossible de charger les localisations. Vérifiez l'API.";
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.page = 0;
    this.load();
  }

  onPageChange(delta: number): void {
    const newPage = this.page + delta;
    if (newPage < 0 || newPage >= this.totalPages) return;
    this.page = newPage;
    this.load();
  }

  onSortChange(sort: string): void {
    this.sort = sort;
    this.page = 0;
    this.load();
  }

  initMap(): void {
    if (typeof L === 'undefined') return;
    this.map = L.map('map').setView([36.8065, 10.1815], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);
    this.markersLayer = L.layerGroup().addTo(this.map);

    this.map.on('click', (e: any) => {
      if (this.editingId != null) return;
      this.placePendingMarker(e.latlng.lat, e.latlng.lng);
      this.form = {
        ...this.form,
        latitude: Number(e.latlng.lat.toFixed(6)),
        longitude: Number(e.latlng.lng.toFixed(6))
      };
      this.pendingPick = true;
      this.formMsg = '';
      this.formMsgType = '';
      // Reverse geocoding : adresse auto-remplie
      this.reverseGeocode(e.latlng.lat, e.latlng.lng).subscribe({
        next: (address) => {
          if (address) {
            this.form.adresse = address;
          }
        },
        error: () => {}
      });
    });

    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 0);
  }

  placePendingMarker(lat: number, lng: number): void {
    if (!this.map) return;
    if (this.pendingMarker) {
      this.pendingMarker.setLatLng([lat, lng]);
    } else {
      const icon = L.divIcon({
        className: 'pending-pin',
        html: '<div class="pending-pin-dot"></div>',
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      this.pendingMarker = L.marker([lat, lng], { icon, draggable: true }).addTo(this.map);
      this.pendingMarker.on('dragend', (ev: any) => {
        const p = ev.target.getLatLng();
        this.form = {
          ...this.form,
          latitude: Number(p.lat.toFixed(6)),
          longitude: Number(p.lng.toFixed(6))
        };
        this.pendingPick = true;
      });
    }
  }

  clearPendingMarker(): void {
    if (this.pendingMarker && this.map) {
      this.map.removeLayer(this.pendingMarker);
      this.pendingMarker = null;
    }
    this.pendingPick = false;
  }

  renderMarkers(): void {
    if (!this.markersLayer || !this.map) return;
    this.markersLayer.clearLayers();
    const bounds: any[] = [];

    this.localisations.forEach((loc) => {
      if (loc.latitude == null || loc.longitude == null) return;
      const marker = L.marker([loc.latitude, loc.longitude]).addTo(this.markersLayer);
      marker.bindPopup(`<strong>${this.escapeHtml(loc.adresse)}</strong><br>${loc.latitude}, ${loc.longitude}`);
      marker.on('click', () => this.edit(loc));
      bounds.push([loc.latitude, loc.longitude]);
    });

    if (bounds.length === 1) {
      this.map.setView(bounds[0], 13);
    } else if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
    }
  }

  focusOnMap(loc: Localisation): void {
    if (!this.map || loc.latitude == null || loc.longitude == null) return;
    this.map.setView([loc.latitude, loc.longitude], 14);
  }

  edit(loc: Localisation): void {
    this.editingId = loc.id ?? null;
    this.form = { adresse: loc.adresse, latitude: loc.latitude, longitude: loc.longitude };
    this.formMsg = '';
    this.formMsgType = '';
    this.clearPendingMarker();
    this.focusOnMap(loc);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = { adresse: '', latitude: 36.8065, longitude: 10.1815 };
    this.formMsg = '';
    this.formMsgType = '';
    this.clearPendingMarker();
  }

  save(): void {
    if (!this.form.adresse.trim()) {
      this.showMsg("L'adresse est requise.", 'error');
      return;
    }
    if (this.editingId == null && !this.pendingPick) {
      this.showMsg('Cliquez sur la carte pour choisir un emplacement.', 'error');
      return;
    }
    const payload: Localisation = {
      adresse: this.form.adresse.trim(),
      latitude: Number(this.form.latitude),
      longitude: Number(this.form.longitude)
    };
    this.saving = true;
    this.formMsg = '';

    const req = this.editingId != null
        ? this.locService.update(this.editingId, payload)
        : this.locService.create(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showMsg(this.editingId != null ? 'Localisation modifiée.' : 'Localisation ajoutée.', 'success');
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        const msg = err?.error?.message || err?.error?.error || 'Une erreur est survenue.';
        this.showMsg(msg, 'error');
      }
    });
  }

  remove(loc: Localisation): void {
    if (loc.id == null) return;
    if (!confirm(`Supprimer la localisation "${loc.adresse}" ?`)) return;
    this.locService.delete(loc.id).subscribe({
      next: () => {
        if (this.editingId === loc.id) this.resetForm();
        this.load();
      },
      error: () => alert('Suppression impossible.')
    });
  }

  reverseGeocode(lat: number, lng: number): Observable<string> {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=fr`;
    return this.http.get<{ display_name?: string }>(url, {
      headers: { 'Accept-Language': 'fr' }
    }).pipe(
        map(res => res.display_name || ''),
        catchError(() => of(''))
    );
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }

  private escapeHtml(value: string): string {
    return (value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
  }
}
