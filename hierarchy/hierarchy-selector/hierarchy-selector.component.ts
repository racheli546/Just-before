import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { TranslocoModule } from '@ngneat/transloco';
import { Subject, takeUntil } from 'rxjs';
import { EntityHierarchyAssignmentCreateDTO, EntityHierarchyAssignmentListDTO } from 'src/app/core/models/entity-hierarchy-assignment/entity-hierarchy-assignment.model';
import { HierarchyLevelWithValuesDTO, HierarchyValueDTO } from 'src/app/core/models/hierarchy/hierarchy-level-definition/hierarchy-level-with-values.dto';
import { EntityHierarchyAssignmentService } from 'src/app/core/services/entity-hierarchy-assignment.service';
import { HierarchyLevelDefinitionService } from 'src/app/core/services/hierarchy/hierarchy-level-definition.service';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-hierarchy-selector',
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    ReactiveFormsModule,
    TranslocoModule,
    MatInputModule,
    MatAutocompleteModule,
    FormsModule
  ],
  standalone: true,
  templateUrl: './hierarchy-selector.component.html',
  styleUrl: './hierarchy-selector.component.scss'
})
export class HierarchySelectorComponent implements OnInit, OnChanges, OnDestroy {

  // Input: the type of entity this hierarchy applies to
  @Input() entityKey!: string;

  // Input: ID of the current entity (used when editing existing assignments)
  @Input() entityId?: number;

  // Input: external trigger to initiate saving (e.g., from parent form)
  @Input() saveTrigger!: EventEmitter<number>;

  // Input: define disabled to input
  @Input() disabled: boolean = false;


  // Output: notifies parent when save operation is completed
  @Output() saveCompleted = new EventEmitter<void>();

  // Reactive form to manage hierarchy level selections
  form!: FormGroup;

  // All hierarchy levels (each with its possible values)
  hierarchyLevels: HierarchyLevelWithValuesDTO[] = [];

  // Current assignments already saved for this entity
  existingAssignments: EntityHierarchyAssignmentListDTO[] = [];

  // UI state flags
  isLoading = false;
  isLoadingAssignments = false;
  isSaving = false;

  // Used for unsubscribing from observables when component is destroyed
  private destroy$ = new Subject<void>();

  // Filtered options for each hierarchy level based on parent selections
  filteredOptions: { [key: string]: HierarchyValueDTO[] } = {};

  // References to form controls for each hierarchy level, indexed by level ID
  autoMap: { [levelId: number]: any } = {};


  constructor(
    private fb: FormBuilder,
    private hierarchyService: HierarchyLevelDefinitionService,
    private assignmentService: EntityHierarchyAssignmentService
  ) { }

  // Lifecycle hook – on init, load hierarchy levels and set up save trigger
  ngOnInit(): void {
    this.loadData();
    this.subscribeToSaveTrigger();
  }

  // Lifecycle hook – called when input values change
  ngOnChanges(changes: SimpleChanges): void {
    // If entityId changes (and it's not the first time), reload assignments
    if (changes['entityId'] && !changes['entityId'].firstChange) {
      this.loadData(); // טען את כל ההיררכיה + assignments מחדש
    }
  }

  // Lifecycle hook – cleanup subscriptions to avoid memory leaks
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Subscribe to external save trigger (e.g., from a parent component)
  private subscribeToSaveTrigger(): void {
    if (this.saveTrigger) {
      this.saveTrigger.pipe(takeUntil(this.destroy$)).subscribe((id) => this.save(id));
    }
  }

  // Load hierarchy levels and initialize the form
  private loadData(): void {
    this.isLoading = true;

    // Load the hierarchy levels for the current entity type
    this.hierarchyService.getHierarchyForEntity(this.entityKey)
      .pipe(takeUntil(this.destroy$))
      .subscribe(levels => {
        // Save and sort hierarchy levels by their order (levelIndex)
        this.hierarchyLevels = levels.sort((a, b) => a.levelIndex - b.levelIndex);

        // Build form controls dynamically for each level
        this.buildForm();

        // Initialize filtered options and listen for control changes
        this.hierarchyLevels.forEach((level, index) => {
          const controlName = this.getControlName(level.levelDefinitionId);
          const control = this.form.get(controlName);
          if (!control) return;

          // Load all values as initial options (no filtering yet)
          this.filteredOptions[controlName] = level.values;

          // Listen to input changes for dynamic filtering
          control.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(input => {
              const searchText = typeof input === 'string' ? input : input?.name;

              // Filter current level values by parent + search text
              this.filteredOptions[controlName] = this.getFilteredValues(level.levelIndex, searchText);

              // Reset all levels below the one being edited
              this.resetLevelsBelow(index);

              // Preload filtered values for the next level (to show available options)
              const nextLevel = this.hierarchyLevels.find(l => l.levelIndex === level.levelIndex + 1);
              if (nextLevel) {
                const nextControlName = this.getControlName(nextLevel.levelDefinitionId);
                this.filteredOptions[nextControlName] = this.getFilteredValues(nextLevel.levelIndex);
              }

              // Enable/disable fields based on selection state
              this.updateEnabledStates();
            });
        });

        // Automatically enable the first level with available options
        const firstLevel = this.hierarchyLevels.find(l => l.levelIndex === 0);
        if (firstLevel) {
          const controlName = this.getControlName(firstLevel.levelDefinitionId);
          const control = this.form.get(controlName);
          if (control) {
            control.enable({ emitEvent: false });
            this.filteredOptions[controlName] = this.getFilteredValues(0);
          }
        }

        // If editing an existing entity – load existing assignments
        if (this.entityId !== undefined && this.entityId !== null) {
          this.loadAssignments();
        } else {
          this.updateEnabledStates();
        }

        this.isLoading = false;
      });
  }

  displayFn = (value: HierarchyValueDTO): string => value?.name || '';


  // Dynamically build form controls for each level
  private buildForm(): void {
    this.form = this.fb.group({});
    this.form = this.fb.group({});
    this.hierarchyLevels.forEach(level => {
      this.form.addControl(
        this.getControlName(level.levelDefinitionId),
        this.fb.control({ value: null, disabled: true })  // שליטה רק ב-TS
      );
    });
  }

  // Helper to consistently build control names
  private getControlName(levelId: number): string {
    return `level_${levelId}`;
  }

  // Enable/disable levels based on selected parent values
  private updateEnabledStates(): void {
    let enableNext = true;

    for (const level of this.hierarchyLevels) {
      const control = this.form.get(this.getControlName(level.levelDefinitionId));
      if (!control) continue;

      if (enableNext) {
        const options = this.filteredOptions[this.getControlName(level.levelDefinitionId)] || [];
        if (options.length > 0) {
          control.enable({ emitEvent: false });
          enableNext = !!control.value;
        } else {
          control.reset(null, { emitEvent: false });
          control.disable({ emitEvent: false });
          enableNext = false;
        }
      } else {
        control.reset(null, { emitEvent: false });
        control.disable({ emitEvent: false });
      }
    }
  }


  // Reset values in all levels below a given level index
  private resetLevelsBelow(levelIndex: number): void {
    const levelsToReset = this.hierarchyLevels.filter(l => l.levelIndex > levelIndex);
    levelsToReset.forEach(level => {
      const control = this.form.get(this.getControlName(level.levelDefinitionId));
      if (control) {
        control.reset(null, { emitEvent: false }); // לא לשכוח למנוע loop אינסופי
        control.disable({ emitEvent: false });

        // איפוס האופציות המסוננות
        this.filteredOptions[this.getControlName(level.levelDefinitionId)] = [];
      }
    });
  }


  // Load existing hierarchy assignments from the server
  private loadAssignments(): void {
    if (!this.entityId) return;

    this.isLoadingAssignments = true;

    this.assignmentService.getHierarchyAssignmentsForEntity(this.entityKey, this.entityId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(assignments => {
        this.existingAssignments = assignments;

        assignments.forEach(a => {
          const level = this.hierarchyLevels.find(l => l.levelDefinitionId === a.levelDefinitionId);
          const selected = level?.values.find(v => v.id === a.valueId);
          if (selected) {
            this.form.get(this.getControlName(a.levelDefinitionId))?.setValue(selected);
          }
        });

        this.isLoadingAssignments = false;

        this.updateEnabledStates();
      });
  }

  // Filter values for a level based on selected parent value
  getFilteredValues(levelIndex: number, searchText?: string): HierarchyValueDTO[] {
    const currentLevel = this.hierarchyLevels.find(l => l.levelIndex === levelIndex);
    if (!currentLevel) return [];

    const parentLevel = this.hierarchyLevels.find(l => l.levelIndex === levelIndex - 1);
    const parentSelected = parentLevel
      ? this.form.get(this.getControlName(parentLevel.levelDefinitionId))?.value
      : null;

    const parentValueId = parentSelected?.id ?? null;

    let values = currentLevel.values;

    if (parentLevel && !parentValueId) return [];

    if (parentValueId) {
      values = values.filter(v => v.parentValueId === parentValueId);
    }

    if (searchText) {
      return values.filter(v =>
        v.name.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    return values;
  }



  // Prepare the list of assignments to be saved based on selected values
  private getAssignmentsToSave(entityId: number): EntityHierarchyAssignmentCreateDTO[] {
    return this.hierarchyLevels
      .map(level => {
        const selected: HierarchyValueDTO = this.form.get(this.getControlName(level.levelDefinitionId))?.value;
        const valueId = selected?.id;

        return {
          relatedEntity: this.entityKey,
          relatedEntityId: entityId,
          levelDefinitionId: level.levelDefinitionId,
          valueId: valueId || null
        };
      })
      .filter((a): a is EntityHierarchyAssignmentCreateDTO => a !== null);
  }

  // Save all selected hierarchy assignments to the server
  save(entityId: number): void {
    this.isSaving = true;
    const assignments = this.getAssignmentsToSave(entityId);

    this.assignmentService.saveAssignments(assignments).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.loadAssignments(); // Reload to reflect new saved state
        this.saveCompleted.emit(); // Notify parent
      },
      complete: () => this.isSaving = false,
      error: () => this.isSaving = false
    });
  }
}

