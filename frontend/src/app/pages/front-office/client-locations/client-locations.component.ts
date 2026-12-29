import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LocalisationService, LocalisationPage } from '../../../services/localisation.service';
import { Localisation } from '../../../models/localisation.model';

declare const L: any;

@Component({
  selector: 'app-client-locations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './client-locations.component.html',
  styleUrl: './client-locations.component.css'
})
export class ClientLocationsComponent implements OnInit, AfterViewInit, OnDestroy {
  localisations: Localisation[] = [];
  loading = true;
  error = '';
  query = '';
  selectedKey: string | null = null;

  private map: any;
  private markersLayer: any;
  private markers = new Map<string, any>();

  constructor(private locService: LocalisationService) {}

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
      this.markersLayer = null;
      this.markers.clear();
    }
  }

  get filtered(): Localisation[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.localisations;
    return this.localisations.filter(l => (l.adresse || '').toLowerCase().includes(q));
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.locService.list().subscribe({
      next: (data) => {
        this.localisations = (data as LocalisationPage)?.content || [];
        this.loading = false;
        this.renderMarkers();
      },
      error: () => {
        this.error = "Impossible de charger les localisations. Vérifiez que l'API est disponible.";
        this.loading = false;
        this.renderMarkers();
      }
    });
  }

  onSearch(): void {
    this.selectedKey = null;
    this.renderMarkers();
  }

  initMap(): void {
    if (typeof L === 'undefined') return;
    this.map = L.map('client-map').setView([36.8065, 10.1815], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);
    this.markersLayer = L.layerGroup().addTo(this.map);
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 0);
    this.renderMarkers();
  }

  renderMarkers(): void {
    if (!this.map || !this.markersLayer) return;
    this.markersLayer.clearLayers();
    this.markers.clear();
    const bounds: any[] = [];

    this.filtered.forEach((loc, index) => {
      if (loc.latitude == null || loc.longitude == null) return;
      const key = this.keyFor(loc, index);
      const marker = L.marker([loc.latitude, loc.longitude]).addTo(this.markersLayer);
      marker.bindPopup(
          `<strong>${this.escapeHtml(loc.adresse)}</strong><br><span>${loc.latitude}, ${loc.longitude}</span>`
      );
      marker.on('click', () => this.selectedKey = key);
      this.markers.set(key, marker);
      bounds.push([loc.latitude, loc.longitude]);
    });

    if (bounds.length === 1) {
      this.map.setView(bounds[0], 13);
    } else if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else if (bounds.length === 0) {
      this.map.setView([36.8065, 10.1815], 7);
    }
  }

  focusOn(loc: Localisation): void {
    const index = this.filtered.indexOf(loc);
    const key = this.keyFor(loc, index);
    this.selectedKey = key;
    if (!this.map || loc.latitude == null || loc.longitude == null) return;
    this.map.setView([loc.latitude, loc.longitude], 14);
    const marker = this.markers.get(key);
    if (marker) marker.openPopup();
  }

  private keyFor(loc: Localisation, index: number): string {
    return loc.id != null ? String(loc.id) : `idx-${index}`;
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
