import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { HierarchyLevelDefinitionListDTO } from 'src/app/core/models/hierarchy/hierarchy-level-definition/hierarchy-level-definition-list.dto';
import { HierarchyLevelDefinitionService } from 'src/app/core/services/hierarchy/hierarchy-level-definition.service';
import { ListHeaderComponent } from 'src/app/shared/components/headers/list-header.component';
import { PermissionService } from 'src/app/core/services/permission.service';
import { HasPermissionDirective } from 'src/app/shared/directives/has-permission.directive';

@Component({
  selector: 'app-hierarchy-level-definition-list',
  imports: [
    CommonModule,
    ListHeaderComponent,
    TranslocoModule,
    HasPermissionDirective
  ],
  standalone: true,
  templateUrl: './hierarchy-level-definition-list.component.html',
  styleUrl: './hierarchy-level-definition-list.component.scss'
})
export class HierarchyLevelDefinitionListComponent {

  levels: HierarchyLevelDefinitionListDTO[] = [];
  isLoading = true;
  isError = false;
  canCreate = false;
  canEdit = false;
  isEdit = false;
  isCreate = false;

  constructor(
    private levelService: HierarchyLevelDefinitionService,
    private router: Router,
    private permissionService: PermissionService
  ) { }

  ngOnInit(): void {
    this.canCreate = this.permissionService.hasPermission('HierarchyLevelDefinitions', 'Create');
    this.canEdit = this.permissionService.hasPermission('HierarchyLevelDefinitions', 'Edit');
    this.isEdit = this.router.url.includes('/edit');
    this.isCreate = this.router.url.includes('/create');
    this.loadLevels();
  }

  loadLevels(): void {
    this.isLoading = true;
    this.levelService.getAll().subscribe({
      next: (data) => {
        this.levels = data;
        this.isLoading = false;
      },
      error: () => {
        this.isError = true;
        this.isLoading = false;
      }
    });
  }

  goToEdit(levelId: number) {
    if ((this.canCreate && this.isCreate) || (this.canEdit && this.isEdit))
      this.router.navigate(['/hierarchy', levelId]);
    this.router.navigate(['/hierarchy/view', levelId]);

  }
}
