import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReleasesTable } from './releases-table';

describe('ReleasesTable', () => {
  let component: ReleasesTable;
  let fixture: ComponentFixture<ReleasesTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReleasesTable],
    }).compileComponents();

    fixture = TestBed.createComponent(ReleasesTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
