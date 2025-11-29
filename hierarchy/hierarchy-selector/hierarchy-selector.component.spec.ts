import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HierarchySelectorComponent } from './hierarchy-selector.component';

describe('HierarchySelectorComponent', () => {
  let component: HierarchySelectorComponent;
  let fixture: ComponentFixture<HierarchySelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HierarchySelectorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HierarchySelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
