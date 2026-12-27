import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjouterPrestationComponent } from './ajouter-prestation.component';

describe('AjouterPrestationComponent', () => {
  let component: AjouterPrestationComponent;
  let fixture: ComponentFixture<AjouterPrestationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AjouterPrestationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AjouterPrestationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
