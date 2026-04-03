import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { FloatLabelModule } from 'primeng/floatlabel';
import { DividerModule } from 'primeng/divider';

// ─── Custom validator ─────────────────────────────────────────────────────────
function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPwd = control.get('newPassword')?.value;
    const confirm = control.get('confirmNewPassword')?.value;
    return newPwd && confirm && newPwd !== confirm ? { passwordsMismatch: true } : null;
}

// ─── Interface ────────────────────────────────────────────────────────────────
interface RoleOption { label: string; value: string; }

@Component({
    selector: 'app-user-manag',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        TableModule,
        ButtonModule,
        ToastModule,
        TagModule,
        TooltipModule,
        ToggleSwitchModule,
        DialogModule,
        InputTextModule,
        PasswordModule,
        SelectModule,
        FloatLabelModule,
        DividerModule
    ],
    providers: [MessageService],
    styles: [`
        :host ::ng-deep .p-dialog .p-dialog-content { padding: 1.5rem 2rem; overflow: visible !important; }
        :host ::ng-deep .p-dialog-mask { overflow: visible !important; }
        :host ::ng-deep .p-password { width: 100%; }
        :host ::ng-deep .p-password input { width: 100%; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem 1.5rem; }
        .form-grid .full-width { grid-column: 1 / -1; }
        .field-error { color: #ef4444; font-size: 0.78rem; margin-top: 0.25rem; }
    `],
    template: `
    <div class="card">
        <p-toast></p-toast>

        <!-- ─── Header ────────────────────────────────────────────────────── -->
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-semibold">User Management</h2>
            <p-button
                label="Add Employee"
                icon="pi pi-user-plus"
                severity="success"
                (click)="openAddDialog()"
                pTooltip="Create a new employee"
                tooltipPosition="bottom">
            </p-button>
        </div>

        <!-- ─── Table ─────────────────────────────────────────────────────── -->
        <p-table [value]="users" [loading]="loading" [rows]="10" [paginator]="true"
                 responsiveLayout="scroll" [rowHover]="true">
            <ng-template pTemplate="header">
                <tr>
                    <th pSortableColumn="firstName">Name <p-sortIcon field="firstName"></p-sortIcon></th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th style="width:11rem">Account Status</th>
                    <th style="width:9rem">Attendance</th>
                    <th style="width:9rem">Actions</th>
                </tr>
            </ng-template>

            <ng-template pTemplate="body" let-user>
                <tr>
                    <td class="font-medium">{{user.firstName}} {{user.lastName}}</td>
                    <td>{{user.email}}</td>
                    <td>{{user.phone || '—'}}</td>
                    <td>
                        <p-tag [value]="user.role" [severity]="getRoleSeverity(user.role)"></p-tag>
                    </td>
                    <td>
                        <div class="flex items-center gap-2">
                            <p-toggleswitch
                                [(ngModel)]="user.canLogin"
                                (onChange)="toggleUserStatus(user)"
                                pTooltip="Enable / Disable account"
                                tooltipPosition="bottom">
                            </p-toggleswitch>
                            <p-tag
                                [value]="user.canLogin ? 'Active' : 'Disabled'"
                                [severity]="user.canLogin ? 'success' : 'danger'">
                            </p-tag>
                        </div>
                    </td>
                    <td>
                        <p-tag
                            [value]="user.isClockedIn ? 'Present' : 'Absent'"
                            [severity]="user.isClockedIn ? 'success' : 'secondary'"
                            [rounded]="true"
                            icon="pi pi-map-marker">
                        </p-tag>
                    </td>
                    <td>
                        <div class="flex gap-1">
                            <p-button
                                icon="pi pi-history"
                                [rounded]="true" [text]="true"
                                severity="success"
                                (click)="openHistoryDialog(user)"
                                pTooltip="Historique de pointage"
                                tooltipPosition="bottom">
                            </p-button>
                            <p-button
                                icon="pi pi-pencil"
                                [rounded]="true" [text]="true"
                                severity="info"
                                (click)="openEditDialog(user)"
                                pTooltip="Edit user"
                                tooltipPosition="bottom">
                            </p-button>
                            <p-button
                                icon="pi pi-key"
                                [rounded]="true" [text]="true"
                                severity="warn"
                                (click)="openPasswordDialog(user)"
                                pTooltip="Change password"
                                tooltipPosition="bottom">
                            </p-button>
                            <p-button
                                icon="pi pi-credit-card"
                                [rounded]="true" [text]="true"
                                severity="secondary"
                                (click)="openRfidDialog(user)"
                                pTooltip="Assign RFID badge"
                                tooltipPosition="bottom">
                            </p-button>
                        </div>
                    </td>
                </tr>
            </ng-template>

            <ng-template pTemplate="emptymessage">
                <tr><td colspan="7" class="text-center py-6 text-gray-400">No users found.</td></tr>
            </ng-template>
        </p-table>

        <!-- ═══════════════ DIALOG : ADD EMPLOYEE ═══════════════════ -->
        <p-dialog
            [(visible)]="showAddDialog"
            header="New Employee"
            [modal]="true"
            [style]="{width: '680px', minHeight: '600px'}"
            [contentStyle]="{overflow: 'visible', minHeight: '460px'}"
            [draggable]="false"
            [resizable]="false"
            (onHide)="resetAddForm()">

            <form [formGroup]="addForm">
                <div class="form-grid">

                    <!-- First Name -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">First Name <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="firstName" placeholder="e.g. John" />
                        <small class="field-error"
                            *ngIf="addForm.get('firstName')?.invalid && addForm.get('firstName')?.touched">
                            First name is required.
                        </small>
                    </div>

                    <!-- Last Name -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Last Name <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="lastName" placeholder="e.g. Smith" />
                        <small class="field-error"
                            *ngIf="addForm.get('lastName')?.invalid && addForm.get('lastName')?.touched">
                            Last name is required.
                        </small>
                    </div>

                    <!-- Username -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Username <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="userName" placeholder="e.g. john.smith" />
                        <small class="field-error"
                            *ngIf="addForm.get('userName')?.invalid && addForm.get('userName')?.touched">
                            Username is required.
                        </small>
                    </div>

                    <!-- Email -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Email <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="email" type="email" placeholder="e.g. john@neogest.com" />
                        <small class="field-error"
                            *ngIf="addForm.get('email')?.invalid && addForm.get('email')?.touched">
                            Valid email is required.
                        </small>
                    </div>

                    <!-- Password -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Password <span class="text-red-500">*</span></label>
                        <p-password
                            formControlName="password"
                            placeholder="Min. 8 characters"
                            [toggleMask]="true"
                            [feedback]="true"
                            promptLabel="Enter a password"
                            weakLabel="Weak"
                            mediumLabel="Medium"
                            strongLabel="Strong">
                        </p-password>
                        <small class="field-error"
                            *ngIf="addForm.get('password')?.invalid && addForm.get('password')?.touched">
                            Password is required (min. 8 characters).
                        </small>
                    </div>

                    <!-- Phone -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Phone</label>
                        <input pInputText formControlName="phone" placeholder="e.g. +213 555 123 456" />
                    </div>

                    <!-- Role -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Role <span class="text-red-500">*</span></label>
                        <p-select
                            formControlName="role"
                            [options]="roleOptions"
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Select a role"
                            [style]="{width:'100%'}">
                        </p-select>
                        <small class="field-error"
                            *ngIf="addForm.get('role')?.invalid && addForm.get('role')?.touched">
                            Role is required.
                        </small>
                    </div>



                </div>
            </form>

            <ng-template pTemplate="footer">
                <p-button label="Cancel" icon="pi pi-times" [text]="true"
                    (click)="showAddDialog = false" [disabled]="saving">
                </p-button>
                <p-button label="Create Employee" icon="pi pi-check"
                    severity="success"
                    (click)="submitAddUser()"
                    [loading]="saving"
                    [disabled]="addForm.invalid || saving">
                </p-button>
            </ng-template>
        </p-dialog>

        <!-- ═══════════════ DIALOG : MODIFIER UN UTILISATEUR ══════════════ -->
        <p-dialog
            [(visible)]="showEditDialog"
            [header]="'Modifier — ' + (selectedUser?.firstName || '') + ' ' + (selectedUser?.lastName || '')"
            [modal]="true"
            [style]="{width: '520px', minHeight: '420px'}"
            [contentStyle]="{overflow: 'visible', minHeight: '300px'}"
            [draggable]="false"
            [resizable]="false"
            (onHide)="resetEditForm()">

            <form [formGroup]="editForm">
                <div class="form-grid">

                    <!-- First Name -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">First Name <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="firstName" />
                        <small class="field-error"
                            *ngIf="editForm.get('firstName')?.invalid && editForm.get('firstName')?.touched">
                            First name is required.
                        </small>
                    </div>

                    <!-- Last Name -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Last Name <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="lastName" />
                        <small class="field-error"
                            *ngIf="editForm.get('lastName')?.invalid && editForm.get('lastName')?.touched">
                            Last name is required.
                        </small>
                    </div>

                    <!-- Phone -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Phone</label>
                        <input pInputText formControlName="phone" placeholder="+213 …" />
                    </div>

                    <!-- Role -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Role <span class="text-red-500">*</span></label>
                        <p-select
                            formControlName="role"
                            [options]="roleOptions"
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Select a role"
                            [style]="{width:'100%'}">
                        </p-select>
                        <small class="field-error"
                            *ngIf="editForm.get('role')?.invalid && editForm.get('role')?.touched">
                            Role is required.
                        </small>
                    </div>

                </div>
            </form>

            <ng-template pTemplate="footer">
                <p-button label="Cancel" icon="pi pi-times" [text]="true"
                    (click)="showEditDialog = false" [disabled]="saving">
                </p-button>
                <p-button label="Save" icon="pi pi-save"
                    severity="info"
                    (click)="submitEditUser()"
                    [loading]="saving"
                    [disabled]="editForm.invalid || saving">
                </p-button>
            </ng-template>
        </p-dialog>

        <!-- ═══════════════ DIALOG : CHANGER LE MOT DE PASSE ══════════════ -->
        <p-dialog
            [(visible)]="showPasswordDialog"
            [header]="'Mot de passe — ' + (selectedUser?.firstName || '') + ' ' + (selectedUser?.lastName || '')"
            [modal]="true"
            [style]="{width: '440px'}"
            [draggable]="false"
            [resizable]="false"
            (onHide)="resetPasswordForm()">

            <form [formGroup]="passwordForm" class="flex flex-col gap-4 pt-1">

                <!-- New Password -->
                <div class="flex flex-col gap-1">
                    <label class="font-medium text-sm">New Password <span class="text-red-500">*</span></label>
                    <p-password
                        formControlName="newPassword"
                        placeholder="Min. 8 characters"
                        [toggleMask]="true"
                        [feedback]="true"
                        promptLabel="Enter a password"
                        weakLabel="Weak"
                        mediumLabel="Medium"
                        strongLabel="Strong">
                    </p-password>
                    <small class="field-error"
                        *ngIf="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched">
                        Password is required (min. 8 characters).
                    </small>
                </div>

                <!-- Confirm -->
                <div class="flex flex-col gap-1">
                    <label class="font-medium text-sm">Confirm Password <span class="text-red-500">*</span></label>
                    <p-password
                        formControlName="confirmNewPassword"
                        placeholder="Repeat password"
                        [toggleMask]="true"
                        [feedback]="false">
                    </p-password>
                    <small class="field-error"
                        *ngIf="passwordForm.get('confirmNewPassword')?.touched && passwordForm.errors?.['passwordsMismatch']">
                        Passwords do not match.
                    </small>
                    <small class="field-error"
                        *ngIf="passwordForm.get('confirmNewPassword')?.invalid && passwordForm.get('confirmNewPassword')?.touched && !passwordForm.errors?.['passwordsMismatch']">
                        La confirmation est obligatoire.
                    </small>
                </div>

            </form>

            <ng-template pTemplate="footer">
                <p-button label="Cancel" icon="pi pi-times" [text]="true"
                    (click)="showPasswordDialog = false" [disabled]="saving">
                </p-button>
                <p-button label="Change Password" icon="pi pi-lock"
                    severity="warn"
                    (click)="submitChangePassword()"
                    [loading]="saving"
                    [disabled]="passwordForm.invalid || saving">
                </p-button>
            </ng-template>
        </p-dialog>

        <!-- ═══════════════ DIALOG : RFID BADGE ASSIGNMENT ════════════ -->
        <p-dialog
            [(visible)]="showRfidDialog"
            [header]="'RFID Badge — ' + (selectedRfidUser?.firstName || '') + ' ' + (selectedRfidUser?.lastName || '')"
            [modal]="true"
            [style]="{width: '440px'}"
            [draggable]="false"
            [resizable]="false">

            <div class="flex flex-col gap-5 pt-2">
                <!-- Current badge -->
                <div class="flex items-center gap-3 p-3 rounded-lg bg-surface-100">
                    <i class="pi pi-credit-card text-2xl"
                       [ngClass]="selectedRfidUser?.rfidTag ? 'text-green-500' : 'text-orange-400'"></i>
                    <div>
                        <p class="font-semibold text-sm m-0">Current Badge</p>
                        <p class="text-surface-500 text-sm m-0">{{ selectedRfidUser?.rfidTag || 'No badge assigned' }}</p>
                    </div>
                </div>

                <!-- If already has a badge, show Replace button -->
                <ng-container *ngIf="selectedRfidUser?.rfidTag && !rfidAssignStarted">
                    <p class="text-surface-600 text-sm m-0">
                        This employee already has a badge. Click <strong>Replace Badge</strong> to assign a new one.
                    </p>
                    <p-button label="Replace Badge" icon="pi pi-refresh"
                        severity="warn" styleClass="w-full"
                        (onClick)="startRfidAssign()">
                    </p-button>
                </ng-container>

                <!-- No badge or assign started -->
                <ng-container *ngIf="!selectedRfidUser?.rfidTag || rfidAssignStarted">
                    <div class="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200">
                        <i class="pi pi-spin pi-spinner text-blue-500"></i>
                        <p class="text-blue-700 text-sm m-0">Waiting for badge scan on the SGP reader...</p>
                    </div>
                </ng-container>
            </div>

            <ng-template pTemplate="footer">
                <p-button label="Close" icon="pi pi-times" [text]="true"
                    (click)="showRfidDialog = false; rfidAssignStarted = false; loadUsers()" [disabled]="saving">
                </p-button>
            </ng-template>
        </p-dialog>

        <!-- ═══════════════ DIALOG : ATTENDANCE HISTORY ══════════════ -->
        <p-dialog
            [(visible)]="showHistoryDialog"
            [header]="'Attendance History — ' + (selectedUser?.firstName || '') + ' ' + (selectedUser?.lastName || '')"
            [modal]="true"
            [style]="{width: '600px'}"
            [draggable]="false"
            [resizable]="false">

            <p-table [value]="attendanceHistory" [paginator]="true" [rows]="5" responsiveLayout="scroll">
                <ng-template pTemplate="header">
                    <tr>
                        <th>Entry Time</th>
                        <th>Exit Time</th>
                    </tr>
                </ng-template>
                <ng-template pTemplate="body" let-log>
                    <tr>
                        <td>{{ log.entryTime | date:'dd/MM/yyyy HH:mm:ss' }}</td>
                        <td>{{ log.exitTime ? (log.exitTime | date:'dd/MM/yyyy HH:mm:ss') : 'In progress...' }}</td>
                    </tr>
                </ng-template>
                <ng-template pTemplate="emptymessage">
                    <tr><td colspan="2" class="text-center">No attendance records found.</td></tr>
                </ng-template>
            </p-table>

            <ng-template pTemplate="footer">
                <p-button label="Close" icon="pi pi-times" [text]="true"
                    (click)="showHistoryDialog = false">
                </p-button>
            </ng-template>
        </p-dialog>

    </div>
    `
})
export class UserManag implements OnInit {

    // ─── State ────────────────────────────────────────────────────────────────
    users: any[] = [];
    loading = true;
    saving = false;
    showAddDialog = false;
    showEditDialog = false;
    showPasswordDialog = false;
    showRfidDialog = false;
    showHistoryDialog = false;
    selectedUser: any = null;
    selectedRfidUser: any = null;
    attendanceHistory: any[] = [];

    roleOptions: RoleOption[] = [];

    // ─── Forms ────────────────────────────────────────────────────────────────
    addForm!: FormGroup;
    editForm!: FormGroup;
    passwordForm!: FormGroup;

    // ─── DI ───────────────────────────────────────────────────────────────────
    private http = inject(HttpClient);
    private fb = inject(FormBuilder);
    private messageService = inject(MessageService);

    private readonly API_URL = 'http://localhost:5200/neogest/api/user';
    private readonly POINTAGE_URL = 'http://localhost:5200/neogest/api/pointage';
    private readonly SGP_URL = 'http://192.168.43.141'; // IP du SGP (ESP32)

    intervalId: any;

    // ─── Lifecycle ────────────────────────────────────────────────────────────
    ngOnInit(): void {
        this.buildForms();
        this.loadUsers();
        this.loadRoles();
        this.startSilentPolling();
    }

    ngOnDestroy(): void {
        if (this.intervalId) clearInterval(this.intervalId);
    }

    startSilentPolling(): void {
        this.intervalId = setInterval(() => {
            if (this.loading) return; // Ne pas rafraichir si l'édition est ouverte
            
            this.http.get<any>(`${this.API_URL}/users`).subscribe({
                next: (data) => {
                    if (this.users && this.users.length === data.length) {
                        data.forEach((newData: any) => {
                            const existingUser = this.users.find((u: any) => u.id === newData.id);
                            if (existingUser) {
                                // Update realtime statuses without rebuilding the DOM array
                                existingUser.isClockedIn = newData.isClockedIn;
                                existingUser.rfidTag = newData.rfidTag;
                                existingUser.isActive = newData.isActive;
                            }
                        });
                    } else {
                        this.users = data;
                    }
                }
            });
        }, 1500); // Polling toutes les 1.5 Secondes
    }

    // ─── Load roles ───────────────────────────────────────────────────────────
    loadRoles(): void {
        this.http.get<{ id: string; name: string; isEnabled: boolean }[]>(`${this.API_URL}/roles`).subscribe({
            next: (roles) => {
                this.roleOptions = roles
                    .filter(r => r.isEnabled)
                    .map(r => ({ label: r.name, value: r.id }));
            },
            error: () => this.toast('warn', 'Warning', 'Could not load the role list.')
        });
    }

    // ─── Form Builders ────────────────────────────────────────────────────────
    private buildForms(): void {
        this.addForm = this.fb.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            userName: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(8)]],
            phone: [''],
            role: ['', Validators.required]
        });

        this.editForm = this.fb.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            phone: [''],
            role: ['', Validators.required]
        });

        this.passwordForm = this.fb.group({
            newPassword: ['', [Validators.required, Validators.minLength(8)]],
            confirmNewPassword: ['', Validators.required]
        }, { validators: passwordsMatchValidator });
    }

    // ─── Load users ───────────────────────────────────────────────────────────
    loadUsers(): void {
        this.loading = true;
        this.http.get<any>(`${this.API_URL}/users`).subscribe({
            next: (res) => { this.users = res.data ?? res; this.loading = false; },
            error: () => {
                this.toast('error', 'Error', 'Could not load users.');
                this.loading = false;
            }
        });
    }

    // ─── Toggle status ─────────────────────────────────────────────────────
    toggleUserStatus(user: any): void {
        this.http.patch(`${this.API_URL}/${user.id}/status?canLogin=${user.canLogin}`, {}).subscribe({
            next: (res: any) => this.toast('success', 'Status Updated', res.message),
            error: () => {
                user.canLogin = !user.canLogin;
                this.toast('error', 'Error', 'Could not update account status.');
            }
        });
    }

    // ─── ADD dialog ───────────────────────────────────────────────────────────
    openAddDialog(): void {
        this.resetAddForm();
        this.showAddDialog = true;
    }

    resetAddForm(): void { this.addForm.reset(); }

    submitAddUser(): void {
        if (this.addForm.invalid) { this.addForm.markAllAsTouched(); return; }

        const v = this.addForm.value;
        const payload = {
            firstName: v.firstName,
            lastName: v.lastName,
            userName: v.userName,
            email: v.email,
            password: v.password,
            phone: v.phone || null,
            roleId: v.role,
            rfid_Tag: null   // Assigné séparément via le bouton RFID
        };

        this.saving = true;
        this.http.post<any>(`${this.API_URL}/AddEmployee`, payload).subscribe({
            next: (res) => {
                this.toast('success', 'Success', res.message ?? 'Employee created successfully.');
                this.showAddDialog = false;
                this.loadUsers();
            },
            error: (err) => {
                const msg = err.error?.message ?? 'Failed to create employee.';
                this.toast('error', 'Error', msg);
            },
            complete: () => { this.saving = false; }
        });
    }

    // ─── EDIT dialog ──────────────────────────────────────────────────────────
    openEditDialog(user: any): void {
        this.selectedUser = user;
        this.editForm.setValue({
            firstName: user.firstName ?? '',
            lastName: user.lastName ?? '',
            phone: user.phone ?? '',
            role: user.roleId ?? ''
        });
        this.showEditDialog = true;
    }

    resetEditForm(): void { this.editForm.reset(); this.selectedUser = null; }

    submitEditUser(): void {
        if (this.editForm.invalid) { this.editForm.markAllAsTouched(); return; }

        const v = this.editForm.value;
        const payload = {
            firstName: v.firstName,
            lastName: v.lastName,
            phone: v.phone || null,
            roleId: v.role
        };
        this.saving = true;
        this.http.put<any>(`${this.API_URL}/${this.selectedUser.id}`, payload).subscribe({
            next: (res) => {
                this.toast('success', 'Success', res.message ?? 'User updated successfully.');
                this.showEditDialog = false;
                this.loadUsers();
            },
            error: (err) => {
                const msg = err.error?.message ?? 'Could not update user.';
                this.toast('error', 'Error', msg);
            },
            complete: () => { this.saving = false; }
        });
    }

    // ─── CHANGE PASSWORD dialog ───────────────────────────────────────────────
    openPasswordDialog(user: any): void {
        this.selectedUser = user;
        this.resetPasswordForm();
        this.showPasswordDialog = true;
    }

    resetPasswordForm(): void { this.passwordForm.reset(); }

    submitChangePassword(): void {
        if (this.passwordForm.invalid) { this.passwordForm.markAllAsTouched(); return; }

        const payload = {
            newPassword: this.passwordForm.value.newPassword,
            confirmNewPassword: this.passwordForm.value.confirmNewPassword
        };

        this.saving = true;
        this.http.patch<any>(`${this.API_URL}/admin/change-password/${this.selectedUser.id}`, payload).subscribe({
            next: (res) => {
                this.toast('success', 'Success', res.message ?? 'Password changed.');
                this.showPasswordDialog = false;
            },
            error: (err) => {
                const msg = err.error?.message ?? 'Could not change password.';
                this.toast('error', 'Error', msg);
            },
            complete: () => { this.saving = false; }
        });
    }

    // ─── HISTORIQUE dialog ───────────────────────────────────────────────────
    openHistoryDialog(user: any): void {
        this.selectedUser = user;
        this.http.get<any[]>(`${this.POINTAGE_URL}/history/${user.id}`).subscribe({
            next: (data) => {
                this.attendanceHistory = data || [];
                this.showHistoryDialog = true;
            },
            error: () => this.toast('error', 'Error', 'Could not load attendance history.')
        });
    }

    pollingInterval: any;
    rfidAssignStarted = false;

    // ─── RFID ASSIGN dialog ──────────────────────────────────────────────────
    openRfidDialog(user: any): void {
        this.selectedRfidUser = user;
        this.rfidAssignStarted = false;

        if (user.rfidTag) {
            // L'employé a déjà une carte → afficher le dialogue sans déclencher le SGP
            this.showRfidDialog = true;
        } else {
            // Pas de carte → déclencher directement le mode assignation
            this.startRfidAssign();
        }
    }

    startRfidAssign(): void {
        const user = this.selectedRfidUser;
        if (!user) return;

        const initialTag = user.rfidTag || null;

        this.http.get(`${this.SGP_URL}/mode/assign?userId=${user.id}`, { responseType: 'text' })
            .subscribe({
                next: () => {
                    this.rfidAssignStarted = true;
                    this.showRfidDialog = true;
                    this.toast('info', 'Assignment Mode', 'SGP is ready. Please scan the new badge.');

                    // Poll backend pour vérifier le changement d'assignation
                    if (this.pollingInterval) clearInterval(this.pollingInterval);
                    this.pollingInterval = setInterval(() => {
                        if (!this.showRfidDialog) {
                            clearInterval(this.pollingInterval);
                            return;
                        }
                        this.http.get<any>(`${this.API_URL}/${user.id}`).subscribe({
                            next: (res) => {
                                const u = res.data ?? res;
                                // Succès : le tag a changé (ou a été assigné pour la première fois)
                                const tagChanged = (!initialTag && u.rfidTag) || (initialTag && u.rfidTag && u.rfidTag !== initialTag);
                                if (tagChanged) {
                                    clearInterval(this.pollingInterval);
                                    this.rfidAssignStarted = false;
                                    this.showRfidDialog = false;
                                    this.toast('success', 'Badge Assigned', `Badge ${u.rfidTag} successfully assigned!`);
                                    this.loadUsers();
                                }
                            }
                        });
                    }, 2000);
                },
                error: () => {
                    this.toast('error', 'SGP Error', 'Could not communicate with the SGP reader.');
                    this.showRfidDialog = true;
                }
            });
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────
    getRoleSeverity(role: string): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | undefined {
        switch (role) {
            case 'Admin': return 'danger';
            case 'HubManager': return 'warn';
            case 'HubAgent': return 'info';
            default: return 'secondary';
        }
    }

    private toast(severity: string, summary: string, detail: string): void {
        this.messageService.add({ severity, summary, detail, life: 4000 });
    }
}
