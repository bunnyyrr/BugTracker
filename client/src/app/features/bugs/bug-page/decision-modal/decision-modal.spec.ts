import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DecisionModal } from './decision-modal';

describe('DecisionModal', () => {
  let component: DecisionModal;
  let fixture: ComponentFixture<DecisionModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DecisionModal],
    }).compileComponents();

    fixture = TestBed.createComponent(DecisionModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
