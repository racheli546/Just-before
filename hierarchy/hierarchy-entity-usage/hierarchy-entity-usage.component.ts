import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { HierarchyUsageRuleCreateDTO } from 'src/app/core/models/hierarchy/hierarchy-usage-rule/hierarchy-usage-rule-create.dto';
import { HierarchyUsageRuleListDTO } from 'src/app/core/models/hierarchy/hierarchy-usage-rule/hierarchy-usage-rule-list.dto';
import { HierarchyUsageRuleUpdateDTO } from 'src/app/core/models/hierarchy/hierarchy-usage-rule/hierarchy-usage-rule-update.dto';
import { SystemEntityDTO } from 'src/app/core/models/system-entity/system-entity-list.dto';
import { HierarchyUsageRuleService } from 'src/app/core/services/hierarchy/hierarchy-usage-rule.service';
import { SystemEntityService } from 'src/app/core/services/system-entity.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { PermissionService } from 'src/app/core/services/permission.service';
import { HasPermissionDirective } from 'src/app/shared/directives/has-permission.directive';

@Component({
  selector: 'app-hierarchy-entity-usage',
  imports: [
    CommonModule,
    MatIconModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    FormsModule,
    HasPermissionDirective
  ],
  standalone: true,
  templateUrl: './hierarchy-entity-usage.component.html',
  styleUrl: './hierarchy-entity-usage.component.scss'
})
export class HierarchyEntityUsageComponent {

  @Input() levelId!: number;
  @Input() isViewMode = false;


  entities: SystemEntityDTO[] | undefined = [];
  rules: HierarchyUsageRuleListDTO[] | undefined = [];
  isLoading = true;
  canEdit = false;

  constructor(
    private entityService: SystemEntityService,
    private ruleService: HierarchyUsageRuleService,
    private permissionService: PermissionService
  ) { }

  ngOnInit(): void {
    if (!this.levelId) return;

    Promise.all([
      this.entityService.getAll().toPromise(),
      this.ruleService.getAll().toPromise()
    ]).then(([entities, rules]) => {
      this.entities = entities;
      this.rules = rules ? rules.filter(r => r.levelDefinitionId === this.levelId) : [];
      this.isLoading = false;
    });
  }

  getRuleForEntity(entityId: number): HierarchyUsageRuleListDTO | undefined {
    return this.rules ? this.rules.find(r => r.entityId === entityId) : undefined;
  }

  toggleUsage(entity: SystemEntityDTO): void {
    const existing = this.getRuleForEntity(entity.id);
    if (existing) {
      this.ruleService.delete(existing.id).subscribe(() => {
        this.rules = this.rules ? this.rules.filter(r => r.id !== existing.id) : [];
      });
    } else {
      const dto: HierarchyUsageRuleCreateDTO = {
        entityId: entity.id,
        levelDefinitionId: this.levelId,
        isRequired: false,
      };
      this.ruleService.create(dto).subscribe(() => {
        this.reload();
      });
    }
  }

  updateRule(rule: HierarchyUsageRuleListDTO, field: keyof HierarchyUsageRuleUpdateDTO, value: any): void {
    const dto: HierarchyUsageRuleUpdateDTO = {
      id: rule.id,
      isRequired: field === 'isRequired' ? !!value : rule.isRequired,
    };

    this.ruleService.update(dto.id, dto).subscribe(() => this.reload());
  }

  reload() {
    this.ruleService.getAll().subscribe(rules => {
      this.rules = rules.filter(r => r.levelDefinitionId === this.levelId);
    });
  }
}
