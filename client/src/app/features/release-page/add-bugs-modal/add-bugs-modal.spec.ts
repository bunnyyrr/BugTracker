import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddBugsModal } from './add-bugs-modal';

describe('AddBugsModal', () => {
  let component: AddBugsModal;
  let fixture: ComponentFixture<AddBugsModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddBugsModal],
    }).compileComponents();

    fixture = TestBed.createComponent(AddBugsModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
