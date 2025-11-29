import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HierarchyLevelDefinitionDetailsDTO } from 'src/app/core/models/hierarchy/hierarchy-level-definition/hierarchy-level-definition-details.dto';
import { HierarchyLevelDefinitionUpdateDTO } from 'src/app/core/models/hierarchy/hierarchy-level-definition/hierarchy-level-definition-update.dto';
import { HierarchyLevelDefinitionService } from 'src/app/core/services/hierarchy/hierarchy-level-definition.service';
import { SaveButtonComponent } from 'src/app/shared/components/buttons/save-button.components';
import { ListHeaderComponent } from 'src/app/shared/components/headers/list-header.component';
import { HierarchyValuesComponent } from '../hierarchy-values/hierarchy-values.component';
import { HierarchyEntityUsageComponent } from '../hierarchy-entity-usage/hierarchy-entity-usage.component';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { NotificationService } from 'src/app/core/services/notification.service';
import { PermissionService } from 'src/app/core/services/permission.service';
import { HasPermissionDirective } from 'src/app/shared/directives/has-permission.directive';

@Component({
  selector: 'app-hierarchy-level-definition-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ListHeaderComponent,
    TranslocoModule,
    SaveButtonComponent,
    MatExpansionModule,
    HierarchyValuesComponent,
    HierarchyEntityUsageComponent,
    MatIconModule,
    HasPermissionDirective
  ],
  standalone: true,
  templateUrl: './hierarchy-level-definition-form.component.html',
  styleUrl: './hierarchy-level-definition-form.component.scss'
})
export class HierarchyLevelDefinitionFormComponent {
  form!: FormGroup;
  isEditMode = false;
  levelId!: number;

  isSaving = false;
  fullPath = '';
  canEdit = false;
  canCreate = false;
  EditOrCreate = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private levelService: HierarchyLevelDefinitionService,
    private notificationService: NotificationService,
    private translocoService: TranslocoService,
    private permissionService: PermissionService
  ) { }

  ngOnInit(): void {
    this.levelId = Number(this.route.snapshot.paramMap.get('id'));
    this.isEditMode = !!this.levelId;
    this.canEdit = this.permissionService.hasPermission('HierarchyLevelDefinitions', 'Edit');
    this.canCreate = this.permissionService.hasPermission('HierarchyLevelDefinitions', 'Create');
    this.EditOrCreate = this.canEdit  && this.isEditMode || this.canCreate;

    this.form = this.fb.group({
      displayName: ['', Validators.required],
      levelIndex: [0, [Validators.required, Validators.min(0), Validators.max(6)]],
      isActive: [true]
    });

    if (this.isEditMode) {
      this.levelService.getById(this.levelId).subscribe((data) => {
        this.form.patchValue(data);
        this.fullPath = data.fullPath || '';
      });
    }
    if (!this.EditOrCreate) {
  this.form.disable();
}
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSaving = true;

    let dto = this.form.value as HierarchyLevelDefinitionDetailsDTO | HierarchyLevelDefinitionUpdateDTO;

    if (this.isEditMode) {
      dto = {
        ...dto,
        id: this.levelId
      } as HierarchyLevelDefinitionUpdateDTO;
    }

    const action = this.isEditMode
      ? this.levelService.update(this.levelId, dto)
      : this.levelService.create(dto);

    action.subscribe({
      next: () => this.router.navigate(['/hierarchy']),
      error: (err) => {
        this.notificationService.error(this.translocoService.translate(this.isEditMode ? 'hierarchy.error.update' : 'hierarchy.error.create'));
        this.isSaving = false;
      },
    });
  }
}
