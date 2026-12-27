import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommanderProduitComponent } from './commander-produit.component';

describe('CommanderProduitComponent', () => {
  let component: CommanderProduitComponent;
  let fixture: ComponentFixture<CommanderProduitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommanderProduitComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommanderProduitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
