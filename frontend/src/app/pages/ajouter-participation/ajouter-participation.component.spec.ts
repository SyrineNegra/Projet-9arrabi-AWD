import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjouterParticipationComponent } from './ajouter-participation.component';

describe('AjouterParticipationComponent', () => {
  let component: AjouterParticipationComponent;
  let fixture: ComponentFixture<AjouterParticipationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AjouterParticipationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AjouterParticipationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
