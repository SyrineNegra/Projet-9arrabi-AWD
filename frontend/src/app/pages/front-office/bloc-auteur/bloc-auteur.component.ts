import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-bloc-auteur',
  standalone: true,
  template: `
    <aside class="auteur">
      <img class="avatar" src="icone-user.png" alt="" width="56" height="56" />
      <strong>{{ nom }}</strong>
      <small>Rejoint le {{ rejointLe }}</small>
    </aside>
    <div class="contenu">
      <ng-content />
      <small class="date">Ajouté le {{ ajouteLe }}</small>
    </div>
  `,
  styles: [`
    :host { display: flex; gap: 1rem; align-items: flex-start; margin-bottom: 1rem; }
    .auteur { flex: 0 0 140px; display: flex; flex-direction: column; align-items: center; gap: .25rem; text-align: center; }
    .avatar { border-radius: 50%; object-fit: cover; }
    .contenu { flex: 1; min-width: 0; }
    .date { display: block; margin-top: .25rem; opacity: .7; }
    @media (max-width: 480px) { :host { flex-direction: column; } .auteur { flex-basis: auto; } .contenu { width: 100%; } }
  `]
})
export class BlocAuteurComponent {
  @Input() nom = '9arrabi User';
  @Input() rejointLe = '2026-01-01';
  @Input() ajouteLe = '2026-01-01';
}