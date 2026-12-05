import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateReleaseModal } from './create-release-modal';

describe('CreateReleaseModal', () => {
  let component: CreateReleaseModal;
  let fixture: ComponentFixture<CreateReleaseModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateReleaseModal],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateReleaseModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
