import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BugCreatePage } from './bug-create-page';

describe('BugCreatePage', () => {
  let component: BugCreatePage;
  let fixture: ComponentFixture<BugCreatePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BugCreatePage],
    }).compileComponents();

    fixture = TestBed.createComponent(BugCreatePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
