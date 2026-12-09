import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemoveBugsModal } from './remove-bugs-modal';

describe('RemoveBugsModal', () => {
  let component: RemoveBugsModal;
  let fixture: ComponentFixture<RemoveBugsModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemoveBugsModal],
    }).compileComponents();

    fixture = TestBed.createComponent(RemoveBugsModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
