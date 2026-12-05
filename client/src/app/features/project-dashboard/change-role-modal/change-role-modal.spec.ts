import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeRoleModal } from './change-role-modal';

describe('ChangeRoleModal', () => {
  let component: ChangeRoleModal;
  let fixture: ComponentFixture<ChangeRoleModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeRoleModal],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeRoleModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
