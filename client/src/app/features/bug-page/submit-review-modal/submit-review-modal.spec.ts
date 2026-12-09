import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubmitReviewModal } from './submit-review-modal';

describe('SubmitReviewModal', () => {
  let component: SubmitReviewModal;
  let fixture: ComponentFixture<SubmitReviewModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubmitReviewModal],
    }).compileComponents();

    fixture = TestBed.createComponent(SubmitReviewModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
