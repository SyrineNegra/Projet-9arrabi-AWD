import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { of, Observable } from 'rxjs';
import {Produit} from "../../models/produit.model";
import {ProduitService} from "../../services/produit.service";

declare const L: any;

@Component({
  selector: 'app-ajouter-produit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ajouter-produit.component.html',
  styleUrl: './ajouter-produit.component.css'
})
export class AjouterProduitComponent implements OnInit, AfterViewInit {
  form: Produit = this.emptyForm();
  editingId: number | null = null;
  loading = false;
  saving = false;
  formMsg = '';
  formMsgType: 'success' | 'error' | '' = '';
  pendingPick = false;

  private map: any;
  private marker: any;

  constructor(
      private route: ActivatedRoute,
      private router: Router,
      private produitService: ProduitService,
      private http: HttpClient
  ) {}

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId != null) {
      const id = Number(rawId);
      if (!Number.isNaN(id)) {
        this.editingId = id;
        this.loadProduit(id);
      }
    }
  }

  ngAfterViewInit(): void {
    if (!this.editingId) {
      this.initMap();
    } else if (this.form.latitude && this.form.longitude) {
      this.initMapWithMarker(this.form.latitude, this.form.longitude);
    }
  }

  private emptyForm(): Produit {
    return {
      nom: '',
      description: '',
      prix: 0,
      stock: 0,
      categorie: '',
      localisationId: undefined,
      latitude: undefined,
      longitude: undefined,
      adresse: ''
    };
  }

  private loadProduit(id: number): void {
    this.loading = true;
    this.produitService.get(id).subscribe({
      next: (p) => {
        this.form = {
          id: p.id,
          nom: p.nom ?? '',
          description: p.description ?? '',
          prix: p.prix ?? 0,
          stock: p.stock ?? 0,
          categorie: p.categorie ?? '',
          localisationId: undefined,
          latitude: p.latitude,
          longitude: p.longitude,
          adresse: p.adresse ?? ''
        };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showMsg('Impossible de charger le produit.', 'error');
      }
    });
  }

  private initMap(): void {
    if (typeof L === 'undefined' || this.map) return;
    this.map = L.map('produit-map').setView([36.8065, 10.1815], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);

    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      this.form.latitude = Number(lat.toFixed(6));
      this.form.longitude = Number(lng.toFixed(6));

      if (this.marker) {
        this.marker.setLatLng([lat, lng]);
      } else {
        this.marker = L.marker([lat, lng]).addTo(this.map);
      }

      this.reverseGeocode(lat, lng).subscribe({
        next: (address) => {
          if (address) {
            this.form.adresse = address;
          }
        },
        error: () => {}
      });
      this.pendingPick = true;
    });
  }

  private initMapWithMarker(lat: number, lng: number): void {
    if (typeof L === 'undefined' || this.map) return;
    this.map = L.map('produit-map').setView([lat, lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);
    this.marker = L.marker([lat, lng]).addTo(this.map);
    this.marker.bindPopup(this.form.adresse || `${lat}, ${lng}`).openPopup();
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

  cancel(): void {
    this.router.navigate(['..'], { relativeTo: this.editingId != null ? this.route.parent : this.route });
  }

  save(): void {
    if (!this.form.nom.trim()) {
      this.showMsg('Le nom est requis.', 'error');
      return;
    }

    const prix = Number(this.form.prix);
    if (!Number.isFinite(prix) || prix < 0) {
      this.showMsg('Le prix doit être supérieur ou égal à 0.', 'error');
      return;
    }

    const stock = Number(this.form.stock);
    if (!Number.isFinite(stock) || stock < 0) {
      this.showMsg('Le stock doit être supérieur ou égal à 0.', 'error');
      return;
    }

    const payload: Produit = {
      id: this.editingId ?? undefined,
      nom: this.form.nom.trim(),
      description: this.form.description.trim(),
      prix,
      stock,
      categorie: this.form.categorie.trim(),
      localisationId: undefined,
      latitude: this.form.latitude,
      longitude: this.form.longitude,
      adresse: this.form.adresse?.trim()
    };

    this.saving = true;
    const req$ = this.editingId != null
        ? this.produitService.update(this.editingId, payload)
        : this.produitService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin/produit']);
      },
      error: (err) => {
        this.saving = false;
        this.showMsg(err?.error?.message || err?.error?.error || 'Erreur.', 'error');
      }
    });
  }

  private showMsg(msg: string, type: 'success' | 'error'): void {
    this.formMsg = msg;
    this.formMsgType = type;
  }
}
