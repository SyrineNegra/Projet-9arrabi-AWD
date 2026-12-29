import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BlocAuteurComponent } from './bloc-auteur.component';

describe('BlocAuteurComponent', () => {
  let component: BlocAuteurComponent;
  let fixture: ComponentFixture<BlocAuteurComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlocAuteurComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BlocAuteurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
