import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HierarchyValueCreateDTO } from 'src/app/core/models/hierarchy/hierarchy-value/hierarchy-value-create.dto';
import { HierarchyValueListDTO } from 'src/app/core/models/hierarchy/hierarchy-value/hierarchy-value-list.dto';
import { HierarchyValueUpdateDTO } from 'src/app/core/models/hierarchy/hierarchy-value/hierarchy-value-update.dto';
import { HierarchyValueService } from 'src/app/core/services/hierarchy/hierarchy-value.service';
import { PermissionService } from 'src/app/core/services/permission.service';
import { HasPermissionDirective } from 'src/app/shared/directives/has-permission.directive';

@Component({
  selector: 'app-hierarchy-values',
  imports: [
    CommonModule,
    MatIconModule,
    TranslocoModule,
    ReactiveFormsModule,
    HasPermissionDirective
  ],
  standalone: true,
  templateUrl: './hierarchy-values.component.html',
  styleUrl: './hierarchy-values.component.scss'
})
export class HierarchyValuesComponent implements OnInit {

  @Input() levelId!: number;
  @Input() isViewMode = false;


  values: HierarchyValueListDTO[] = [];
  upperLevelValues: HierarchyValueListDTO[] | null = null;

  form!: FormGroup;

  isLoading = false;
  isSaving = false;
  canEditOrCreate = false;


  constructor(
    private valueService: HierarchyValueService,
    private fb: FormBuilder,
    private transloco: TranslocoService,
    private permissionService: PermissionService
  ) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      value: ['', Validators.required],
      parentValueId: [null]
    });
const canEdit = this.permissionService.hasPermission('HierarchyLevelDefinitions', 'Edit');
  const canCreate = this.permissionService.hasPermission('HierarchyLevelDefinitions', 'Create');

  this.canEditOrCreate = (!this.isViewMode && (canEdit || canCreate));
    this.loadValues();

  }

  loadValues() {
    this.isLoading = true;
    this.valueService.getByLevel(this.levelId).subscribe({
      next: res => {
        this.values = res;
        if (this.upperLevelValues == null) {
          this.valueService.getUpperLevelByLevelId(this.levelId).subscribe({
            next: res => {
              this.upperLevelValues = res || [];
            },
            error: () => this.isLoading = false,
          });
        }
      },
      error: () => this.isLoading = false,
      complete: () => this.isLoading = false
    });
  }


  addValue() {
    if (this.form.invalid || this.isSaving) return;

    this.isSaving = true;
    const dto: HierarchyValueCreateDTO = {
      levelDefinitionId: this.levelId, name: this.form.value.value, parentValueId: this.form.value.parentValueId
    };
    this.valueService.create(dto).subscribe({
      next: res => {
        this.form.get('value')?.reset();
        this.isSaving = false;
        this.loadValues();
      },
      error: () => this.isSaving = false
    });
  }

  deleteValue(id: number) {
    this.valueService.delete(id).subscribe({
      next: () => this.values = this.values.filter(v => v.id !== id)
    });
  }

  updateValue(item: HierarchyValueUpdateDTO, event: Event) {
    const newValue = (event.target as HTMLInputElement)?.value || '';
    if (item.name === newValue) return;

    const updated: HierarchyValueUpdateDTO = { ...item, name: newValue };
    this.valueService.update(item.id, updated).subscribe({
      next: () => item.name = newValue
    });
  }

  getGroupedValues(): { parentName: string, items: HierarchyValueListDTO[] }[] {
    const groups: { [key: string]: HierarchyValueListDTO[] } = {};

    for (const val of this.values) {
      const key = val.parentValueId?.toString() ?? 'null';
      if (!groups[key]) groups[key] = [];
      groups[key].push(val);
    }

    const result = Object.entries(groups).map(([key, items]) => {
      const parent = this.upperLevelValues?.find(p => p.id.toString() === key);
      return {
        parentName: parent?.name ?? this.transloco.translate('hierarchy.notUpperLevel') ?? '',
        items
      };
    });

    return result;
  }
}
