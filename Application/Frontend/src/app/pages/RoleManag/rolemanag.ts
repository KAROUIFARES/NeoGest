import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';
import { API_BASE_URL } from '../../api-config';

interface Role {
    name: string;
    isEnabled: boolean;
}

@Component({
    selector: 'app-role-manag',
    standalone: true,
    imports: [
        CommonModule,
        TableModule,
        ButtonModule,
        ToastModule,
        DialogModule,
        InputTextModule,
        FormsModule,
        TagModule,
        ToggleSwitchModule,
        TooltipModule
    ],
    providers: [MessageService],
    template: `
    <div class="card">
        <p-toast></p-toast>
        
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-semibold">Role Management</h2>
            <p-button label="Add New Role" icon="pi pi-plus" severity="success" (click)="showAddDialog()" pTooltip="Create a new system role" tooltipPosition="bottom"></p-button>
        </div>

        <p-table [value]="roles" [loading]="loading" responsiveLayout="scroll">
            <ng-template pTemplate="header">
                <tr>
                    <th>Role Name</th>
                    <th style="width: 15rem">Status</th>
                </tr>
            </ng-template>
            <ng-template pTemplate="body" let-role>
                <tr>
                    <td>
                        <span class="font-medium">{{role.name}}</span>
                    </td>
                    <td>
                        <div class="flex items-center gap-3">
                            <p-toggleswitch [(ngModel)]="role.isEnabled" (onChange)="toggleRoleStatus(role)" [pTooltip]="role.isEnabled ? 'Disable this role' : 'Enable this role'" tooltipPosition="bottom"></p-toggleswitch>
                            <p-tag [value]="role.isEnabled ? 'Active' : 'Disabled'" 
                                   [severity]="role.isEnabled ? 'success' : 'danger'">
                            </p-tag>
                        </div>
                    </td>
                </tr>
            </ng-template>
        </p-table>

        <p-dialog [(visible)]="displayDialog" header="Add New Role" [modal]="true" [style]="{width: '450px'}">
            <div class="flex flex-col gap-4">
                <div class="field">
                    <label for="roleName" class="block font-medium mb-1">Role Name</label>
                    <input pInputText id="roleName" [(ngModel)]="roleNameInput" class="w-full" placeholder="Ex: Operator" />
                </div>
            </div>
            <ng-template pTemplate="footer">
                <p-button label="Cancel" icon="pi pi-times" [text]="true" (click)="displayDialog = false" pTooltip="Close without saving" tooltipPosition="bottom"></p-button>
                <p-button label="Save" icon="pi pi-check" (click)="saveRole()" [disabled]="!roleNameInput" pTooltip="Confirm and create role" tooltipPosition="bottom"></p-button>
            </ng-template>
        </p-dialog>
    </div>
    `,
    styles: [`
        :host ::ng-deep .p-toggleswitch {
            vertical-align: middle;
        }
    `]
})
export class RoleManag implements OnInit {
    roles: Role[] = [];
    loading: boolean = true;
    displayDialog: boolean = false;
    roleNameInput: string = '';

    private http = inject(HttpClient);
    private messageService = inject(MessageService);
    private readonly API_URL = `${API_BASE_URL}/neogest/api/user/roles`;

    ngOnInit() {
        this.loadRoles();
    }

    loadRoles() {
        this.loading = true;
        this.http.get<Role[]>(this.API_URL).subscribe({
            next: (res) => {
                this.roles = res;
                this.loading = false;
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load roles.' });
                this.loading = false;
            }
        });
    }

    showAddDialog() {
        this.roleNameInput = '';
        this.displayDialog = true;
    }

    saveRole() {
        const payload = { roleName: this.roleNameInput };
        this.http.post(this.API_URL, payload).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Role added successfully.' });
                this.loadRoles();
                this.displayDialog = false;
            },
            error: (err) => {
                const errorMessage = err.error?.message || 'Could not add role.';
                this.messageService.add({ severity: 'error', summary: 'Error', detail: errorMessage });
            }
        });
    }

    toggleRoleStatus(role: Role) {
        // Construct URL with query param
        const url = `${this.API_URL}/${role.name}/status?isEnabled=${role.isEnabled}`;

        this.http.patch(url, {}).subscribe({
            next: (res: any) => {
                const statusText = role.isEnabled ? 'enabled' : 'disabled';
                this.messageService.add({
                    severity: 'success',
                    summary: 'Status Updated',
                    detail: `Role ${role.name} has been ${statusText}.`
                });
            },
            error: (err) => {
                // Revert UI state on error
                role.isEnabled = !role.isEnabled;
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Could not update role status.'
                });
            }
        });
    }
}
