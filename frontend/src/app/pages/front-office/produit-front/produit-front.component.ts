import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ProduitService } from '../../../services/produit.service';
import { Produit } from '../../../models/produit.model';
import { Router } from '@angular/router';

declare const L: any;

interface DistanceInfo {
  distanceKm: number;
  durationMin: number;
}

@Component({
  selector: 'app-produit-front',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produit-front.component.html',
  styleUrl: './produit-front.component.css'
})
export class ProduitFrontComponent implements OnInit, AfterViewInit {
  produits: Produit[] = [];
  loading = true;
  error = '';
  query = '';
  selectedId: number | null = null;
  selectedProduit: Produit | null = null;

  // Carte détails
  map: any = null;
  userMarker: any = null;
  produitMarker: any = null;
  routeLine: any = null;
  mapReady = false;
  userPosition: { lat: number; lng: number } | null = null;
  showDetails = false;
  mapError = '';
  distanceInfo: DistanceInfo | null = null;

  constructor(private produitService: ProduitService, private router: Router, private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    if (this.showDetails && this.selectedProduit) {
      setTimeout(() => this.initDetailsMap(), 100);
    }
  }

  get filtered(): Produit[] {
    const q = this.query.trim().toLowerCase();
    if (!q) return this.produits;
    return this.produits.filter(p =>
        (p.nom || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.categorie || '').toLowerCase().includes(q)
    );
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.produitService.list().subscribe({
      next: (data) => {
        this.produits = data || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les produits.';
        this.loading = false;
      }
    });
  }

  select(p: Produit): void {
    this.selectedProduit = p;
    this.selectedId = p.id ?? null;
    this.showDetails = true;
    this.mapError = '';
    this.distanceInfo = null;
    setTimeout(() => this.initDetailsMap(), 100);
  }

  commander(p: Produit): void {
    this.router.navigate(['/commander'], {
      queryParams: { produitId: p.id }
    });
  }

  retourListe(): void {
    this.showDetails = false;
    this.selectedProduit = null;
    this.selectedId = null;
    this.mapError = '';
    this.distanceInfo = null;
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  // ---- Carte détails : itinéraire utilisateur → produit ----

  private initDetailsMap(): void {
    if (typeof L === 'undefined') return;

    if (!this.map && this.selectedProduit) {
      const lat = this.selectedProduit.latitude ?? 36.8065;
      const lng = this.selectedProduit.longitude ?? 10.1815;
      this.map = L.map('produit-details-map').setView([lat, lng], 14);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
      }).addTo(this.map);
      this.mapReady = true;

      // Marqueur produit
      this.produitMarker = L.marker([lat, lng]).addTo(this.map);
      this.produitMarker.bindPopup(`<b>${this.selectedProduit.nom}</b><br>${this.selectedProduit.adresse || ''}`).openPopup();

      this.locateUser();
    }
  }

  private locateUser(): void {
    if (!this.map || !navigator.geolocation) {
      this.mapError = 'Géolocalisation non disponible sur ce navigateur.';
      this.calculerDistance();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        this.userPosition = { lat: latitude, lng: longitude };

        if (this.userMarker) {
          this.userMarker.setLatLng([latitude, longitude]);
        } else {
          this.userMarker = L.marker([latitude, longitude]).addTo(this.map);
          this.userMarker.bindPopup('Votre position actuelle').openPopup();
        }

        // Tracer l'itinéraire routier entre utilisateur et produit (via OSRM)
        if (this.selectedProduit && this.selectedProduit.latitude && this.selectedProduit.longitude) {
          if (this.routeLine) {
            this.map.removeLayer(this.routeLine);
          }
          this.tracerItineraire(
            { lat: latitude, lng: longitude },
            { lat: this.selectedProduit.latitude, lng: this.selectedProduit.longitude }
          );
        }

        this.calculerDistance();
        this.mapError = '';
      },
      (err) => {
        this.mapError = 'Impossible de récupérer votre position. Autorisez la géolocalisation.';
        this.calculerDistance();
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  private tracerItineraire(origine: { lat: number; lng: number }, destination: { lat: number; lng: number }): void {
    // OSRM attend les coordonnées dans l'ordre longitude,latitude
    const url = `https://router.project-osrm.org/route/v1/driving/${origine.lng},${origine.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

    this.http.get<any>(url).subscribe({
      next: (data) => {
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates;
          // OSRM retourne [lon, lat], Leaflet attend [lat, lon]
          const latLngs = coords.map((c: number[]) => [c[1], c[0]]);

          this.routeLine = L.polyline(latLngs, {
            color: '#007bff',
            weight: 4,
            opacity: 0.8,
            dashArray: '10, 10'
          }).addTo(this.map);

          const bounds = this.routeLine.getBounds();
          this.map.fitBounds(bounds, { padding: [50, 50] });
        } else {
          this.tracerLigneDroite(origine, destination);
        }
      },
      error: () => {
        this.tracerLigneDroite(origine, destination);
      }
    });
  }

  private tracerLigneDroite(origine: { lat: number; lng: number }, destination: { lat: number; lng: number }): void {
    this.routeLine = L.polyline(
      [[origine.lat, origine.lng], [destination.lat, destination.lng]],
      { color: '#007bff', weight: 3, opacity: 0.6, dashArray: '10, 10' }
    ).addTo(this.map);

    const bounds = this.routeLine.getBounds();
    this.map.fitBounds(bounds, { padding: [50, 50] });
  }

  private calculerDistance(): void {
    if (!this.userPosition || !this.selectedProduit) {
      this.distanceInfo = null;
      return;
    }

    const d = this.haversineKm(
      this.userPosition.lat,
      this.userPosition.lng,
      this.selectedProduit.latitude!,
      this.selectedProduit.longitude!
    );

    this.distanceInfo = {
      distanceKm: d,
      durationMin: Math.round(d / 5 * 60) // estimation à 5 km/h à pied
    };
  }

  private haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
