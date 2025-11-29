import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HierarchyFilterComponent } from './hierarchy-filter.component';

describe('HierarchyFilterComponent', () => {
  let component: HierarchyFilterComponent;
  let fixture: ComponentFixture<HierarchyFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HierarchyFilterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HierarchyFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
