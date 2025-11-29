import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslocoModule } from '@ngneat/transloco';
import { Subject, takeUntil } from 'rxjs';
import { HierarchyLevelWithValuesDTO, HierarchyValueDTO } from 'src/app/core/models/hierarchy/hierarchy-level-definition/hierarchy-level-with-values.dto';
import { HierarchyLevelDefinitionService } from 'src/app/core/services/hierarchy/hierarchy-level-definition.service';

@Component({
  selector: 'app-hierarchy-filter',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    TranslocoModule
  ],
  standalone: true,
  templateUrl: './hierarchy-filter.component.html',
  styleUrl: './hierarchy-filter.component.scss'
})
export class HierarchyFilterComponent implements OnInit {
  @Input() entityKey!: string;
  @Input() clearFilters = new EventEmitter();

  @Output() filterChanged = new EventEmitter<{ [levelDefinitionId: number]: number }>();

  form!: FormGroup;
  hierarchyLevels: HierarchyLevelWithValuesDTO[] = [];
  filteredOptions: { [key: string]: HierarchyValueDTO[] } = {};
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private hierarchyService: HierarchyLevelDefinitionService
  ) { }

  ngOnInit(): void {
    this.hierarchyService.getHierarchyForEntity(this.entityKey)
      .pipe(takeUntil(this.destroy$))
      .subscribe(levels => {
        this.hierarchyLevels = levels;
        this.buildForm();
        this.subscribeToClearFilters();
      });

  }

  private subscribeToClearFilters() {
    if (this.clearFilters) {
      this.clearFilters
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => this.clearAll());
    }
  }

  private clearAll() {
    this.hierarchyLevels.forEach(level => {
      const control = this.form.get(this.getControlName(level.levelDefinitionId));
      control?.setValue(null, { emitEvent: false });
    });

    this.filteredOptions = {};
    this.updateFilteredOptions();
    this.emitFilter();
  }

  private buildForm(): void {
    this.form = this.fb.group({});
    this.hierarchyLevels.forEach((level, index) => {
      const controlName = this.getControlName(level.levelDefinitionId);
      this.form.addControl(controlName, this.fb.control(null));
      this.filteredOptions[controlName] = [];

      // valueChanges
      this.form.get(controlName)?.valueChanges
        .pipe(takeUntil(this.destroy$))
        .subscribe(input => {
          const searchText = typeof input === 'string' ? input : input?.name;
          this.filteredOptions[controlName] = this.getFilteredValues(index, searchText);
          this.clearBelow(index);
          this.updateFilteredOptions(index + 1); // טען אופציות לרמה הבאה
          this.emitFilter();
        });
    });

    this.updateFilteredOptions();
  }

  getFilteredValues(levelIndex: number, search?: string): HierarchyValueDTO[] {
    const level = this.hierarchyLevels[levelIndex];
    const parent = this.hierarchyLevels[levelIndex - 1];

    let values = level.values;

    if (parent) {
      const parentVal = this.form.get(this.getControlName(parent.levelDefinitionId))?.value;
      if (!parentVal?.id) return [];
      values = values.filter(v => v.parentValueId === parentVal.id);
    }

    if (search) {
      values = values.filter(v => v.name.toLowerCase().includes(search.toLowerCase()));
    }

    return values;
  }

  private clearBelow(index: number): void {
    this.hierarchyLevels
      .slice(index + 1)
      .forEach(level => {
        const control = this.form.get(this.getControlName(level.levelDefinitionId));
        control?.setValue(null, { emitEvent: false });
        this.filteredOptions[this.getControlName(level.levelDefinitionId)] = [];
      });
  }

  private updateFilteredOptions(fromIndex: number = 0): void {
    this.hierarchyLevels
      .slice(fromIndex)
      .forEach((level, idx) => {
        const controlName = this.getControlName(level.levelDefinitionId);
        this.filteredOptions[controlName] = this.getFilteredValues(fromIndex + idx);
      });
  }

  private emitFilter(): void {
    const selected: { [levelDefinitionId: number]: number } = {};
    this.hierarchyLevels.forEach(level => {
      const val = this.form.get(this.getControlName(level.levelDefinitionId))?.value;
      if (val?.id) {
        selected[level.levelDefinitionId] = val.id;
      }
    });
    this.filterChanged.emit(selected);
  }

  /**
   * Constructs the control name for a given hierarchy level.
   *
   * @param levelId - The unique identifier of the hierarchy level.
   * @returns The constructed control name as a string, prefixed with 'level_'.
   */
  getControlName(levelId: number): string {
    return `level_${levelId}`;
  }

  displayFn = (value: HierarchyValueDTO): string => value?.name || '';

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


}
