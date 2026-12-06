import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDateModal } from './change-date-modal';

describe('ChangeDateModal', () => {
  let component: ChangeDateModal;
  let fixture: ComponentFixture<ChangeDateModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeDateModal],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeDateModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
