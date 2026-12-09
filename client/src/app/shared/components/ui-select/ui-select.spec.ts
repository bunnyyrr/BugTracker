import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiSelect } from './ui-select';

describe('UiSelect', () => {
  let component: UiSelect<string>;
  let fixture: ComponentFixture<UiSelect<string>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiSelect],
    }).compileComponents();

    fixture = TestBed.createComponent<UiSelect<string>>(UiSelect);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
