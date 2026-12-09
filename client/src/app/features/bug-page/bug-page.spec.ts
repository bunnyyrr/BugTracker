import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BugPage } from './bug-page';

describe('BugPage', () => {
  let component: BugPage;
  let fixture: ComponentFixture<BugPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BugPage],
    }).compileComponents();

    fixture = TestBed.createComponent(BugPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
