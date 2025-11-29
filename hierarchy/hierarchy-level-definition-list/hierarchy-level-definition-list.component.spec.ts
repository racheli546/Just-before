import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HierarchyLevelDefinitionListComponent } from './hierarchy-level-definition-list.component';

describe('HierarchyLevelDefinitionListComponent', () => {
  let component: HierarchyLevelDefinitionListComponent;
  let fixture: ComponentFixture<HierarchyLevelDefinitionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HierarchyLevelDefinitionListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HierarchyLevelDefinitionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
