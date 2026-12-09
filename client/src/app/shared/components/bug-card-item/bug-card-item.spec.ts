import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BugCardItem } from './bug-card-item';

describe('BugCardItem', () => {
  let component: BugCardItem;
  let fixture: ComponentFixture<BugCardItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BugCardItem],
    }).compileComponents();

    fixture = TestBed.createComponent(BugCardItem);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
