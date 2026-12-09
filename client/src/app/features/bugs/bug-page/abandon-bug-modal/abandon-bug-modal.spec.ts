import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbandonBugModal } from './abandon-bug-modal';

describe('AbandonBugModal', () => {
  let component: AbandonBugModal;
  let fixture: ComponentFixture<AbandonBugModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AbandonBugModal],
    }).compileComponents();

    fixture = TestBed.createComponent(AbandonBugModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
