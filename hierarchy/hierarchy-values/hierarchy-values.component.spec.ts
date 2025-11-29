import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HierarchyValuesComponent } from './hierarchy-values.component';

describe('HierarchyValuesComponent', () => {
  let component: HierarchyValuesComponent;
  let fixture: ComponentFixture<HierarchyValuesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HierarchyValuesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HierarchyValuesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
