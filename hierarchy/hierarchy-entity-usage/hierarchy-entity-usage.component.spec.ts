import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HierarchyEntityUsageComponent } from './hierarchy-entity-usage.component';

describe('HierarchyEntityUsageComponent', () => {
  let component: HierarchyEntityUsageComponent;
  let fixture: ComponentFixture<HierarchyEntityUsageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HierarchyEntityUsageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HierarchyEntityUsageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
