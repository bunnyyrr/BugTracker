import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReleaseStatusBadge } from './release-status-badge';

describe('ReleaseStatusBadge', () => {
  let component: ReleaseStatusBadge;
  let fixture: ComponentFixture<ReleaseStatusBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReleaseStatusBadge],
    }).compileComponents();

    fixture = TestBed.createComponent(ReleaseStatusBadge);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
