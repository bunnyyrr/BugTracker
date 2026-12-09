import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BugCard } from './bug-card';

describe('BugCard', () => {
  let component: BugCard;
  let fixture: ComponentFixture<BugCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BugCard],
    }).compileComponents();

    fixture = TestBed.createComponent(BugCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
