import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PublishModal } from './publish-modal';

describe('PublishModal', () => {
  let component: PublishModal;
  let fixture: ComponentFixture<PublishModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublishModal],
    }).compileComponents();

    fixture = TestBed.createComponent(PublishModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
