import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-bloc-auteur',
  standalone: true,
  imports: [DatePipe],
  template: `
    <aside class="auteur">
      <img class="avatar" src="icone-user.png" alt="" width="56" height="56" />
      <strong>{{ nom }}</strong>
      <small>Rejoint le {{ rejointLe | date:'dd/MM/yyyy' }}</small>
    </aside>
    <div class="contenu">
      <ng-content />
      @if (ajouteLe) {
        <small class="date">Ajouté le {{ ajouteLe | date:'dd/MM/yyyy' }}</small>
      }
    </div>
  `,
  styles: [`
    :host { display: flex; gap: 16px; align-items: stretch; }
    .auteur { flex: 0 0 120px; align-self: flex-start; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; padding-right: 16px; border-right: 1px solid var(--line, #ebe5db); }
    .avatar { border-radius: 50%; object-fit: cover; background: var(--brand-soft, #eef7f3); }
    .auteur strong { font-size: 13px; color: var(--ink, #1f2a2e); }
    .auteur small, .date { font-size: 11px; color: var(--muted, #5a686d); }
    .contenu { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .date { margin-top: auto; padding-top: 12px; }
    @media (max-width: 480px) {
      :host { flex-direction: column; }
      .auteur { flex-basis: auto; align-self: stretch; flex-direction: row; flex-wrap: wrap; padding: 0 0 10px; border-right: 0; border-bottom: 1px solid var(--line, #ebe5db); }
    }
  `]
})
export class BlocAuteurComponent {
  @Input() nom = '9arrabi User';
  @Input() rejointLe = '2026-01-01';
  @Input() ajouteLe = '2026-01-01';
}