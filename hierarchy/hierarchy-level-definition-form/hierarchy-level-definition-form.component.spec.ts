import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HierarchyLevelDefinitionFormComponent } from './hierarchy-level-definition-form.component';

describe('HierarchyLevelDefinitionFormComponent', () => {
  let component: HierarchyLevelDefinitionFormComponent;
  let fixture: ComponentFixture<HierarchyLevelDefinitionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HierarchyLevelDefinitionFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HierarchyLevelDefinitionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
