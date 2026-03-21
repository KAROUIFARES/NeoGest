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
            <h2 class="text-2xl font-semibold">Gestion des Utilisateurs</h2>
            <p-button
                label="Ajouter un employé"
                icon="pi pi-user-plus"
                severity="success"
                (click)="openAddDialog()"
                pTooltip="Créer un nouvel employé"
                tooltipPosition="bottom">
            </p-button>
        </div>

        <!-- ─── Table ─────────────────────────────────────────────────────── -->
        <p-table [value]="users" [loading]="loading" [rows]="10" [paginator]="true"
                 responsiveLayout="scroll" [rowHover]="true">
            <ng-template pTemplate="header">
                <tr>
                    <th pSortableColumn="firstName">Nom <p-sortIcon field="firstName"></p-sortIcon></th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Rôle</th>
                    <th style="width:11rem">Statut compte</th>
                    <th style="width:9rem">Présence</th>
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
                                pTooltip="Activer / Désactiver le compte"
                                tooltipPosition="bottom">
                            </p-toggleswitch>
                            <p-tag
                                [value]="user.canLogin ? 'Actif' : 'Désactivé'"
                                [severity]="user.canLogin ? 'success' : 'danger'">
                            </p-tag>
                        </div>
                    </td>
                    <td>
                        <p-tag
                            [value]="user.isClockedIn ? 'Présent' : 'Absent'"
                            [severity]="user.isClockedIn ? 'success' : 'secondary'"
                            [rounded]="true"
                            icon="pi pi-map-marker">
                        </p-tag>
                    </td>
                    <td>
                        <div class="flex gap-1">
                            <p-button
                                icon="pi pi-pencil"
                                [rounded]="true" [text]="true"
                                severity="info"
                                (click)="openEditDialog(user)"
                                pTooltip="Modifier l'utilisateur"
                                tooltipPosition="bottom">
                            </p-button>
                            <p-button
                                icon="pi pi-key"
                                [rounded]="true" [text]="true"
                                severity="warn"
                                (click)="openPasswordDialog(user)"
                                pTooltip="Changer le mot de passe"
                                tooltipPosition="bottom">
                            </p-button>
                        </div>
                    </td>
                </tr>
            </ng-template>

            <ng-template pTemplate="emptymessage">
                <tr><td colspan="7" class="text-center py-6 text-gray-400">Aucun utilisateur trouvé.</td></tr>
            </ng-template>
        </p-table>

        <!-- ═══════════════ DIALOG : AJOUTER UN EMPLOYÉ ═══════════════════ -->
        <p-dialog
            [(visible)]="showAddDialog"
            header="Nouvel Employé"
            [modal]="true"
            [style]="{width: '680px', minHeight: '600px'}"
            [contentStyle]="{overflow: 'visible', minHeight: '460px'}"
            [draggable]="false"
            [resizable]="false"
            (onHide)="resetAddForm()">

            <form [formGroup]="addForm">
                <div class="form-grid">

                    <!-- Prénom -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Prénom <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="firstName" placeholder="Ex: Jean" />
                        <small class="field-error"
                            *ngIf="addForm.get('firstName')?.invalid && addForm.get('firstName')?.touched">
                            Le prénom est obligatoire.
                        </small>
                    </div>

                    <!-- Nom -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Nom <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="lastName" placeholder="Ex: Dupont" />
                        <small class="field-error"
                            *ngIf="addForm.get('lastName')?.invalid && addForm.get('lastName')?.touched">
                            Le nom est obligatoire.
                        </small>
                    </div>

                    <!-- Nom d'utilisateur -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Nom d'utilisateur <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="userName" placeholder="Ex: jean.dupont" />
                        <small class="field-error"
                            *ngIf="addForm.get('userName')?.invalid && addForm.get('userName')?.touched">
                            Le nom d'utilisateur est obligatoire.
                        </small>
                    </div>

                    <!-- Email -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Email <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="email" type="email" placeholder="Ex: jean@neogest.fr" />
                        <small class="field-error"
                            *ngIf="addForm.get('email')?.invalid && addForm.get('email')?.touched">
                            Email invalide ou obligatoire.
                        </small>
                    </div>

                    <!-- Mot de passe -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Mot de passe <span class="text-red-500">*</span></label>
                        <p-password
                            formControlName="password"
                            placeholder="Min. 8 caractères"
                            [toggleMask]="true"
                            [feedback]="true"
                            promptLabel="Entrez un mot de passe"
                            weakLabel="Faible"
                            mediumLabel="Moyen"
                            strongLabel="Fort">
                        </p-password>
                        <small class="field-error"
                            *ngIf="addForm.get('password')?.invalid && addForm.get('password')?.touched">
                            Mot de passe obligatoire (min. 8 caractères).
                        </small>
                    </div>

                    <!-- Téléphone -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Téléphone</label>
                        <input pInputText formControlName="phone" placeholder="Ex: +213 555 123 456" />
                    </div>

                    <!-- Rôle -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Rôle <span class="text-red-500">*</span></label>
                        <p-select
                            formControlName="role"
                            [options]="roleOptions"
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Sélectionner un rôle"
                            [style]="{width:'100%'}">
                        </p-select>
                        <small class="field-error"
                            *ngIf="addForm.get('role')?.invalid && addForm.get('role')?.touched">
                            Le rôle est obligatoire.
                        </small>
                    </div>

                    <!-- Tag RFID -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Tag RFID <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="rfidTag" placeholder="Ex: RFID-0042" />
                        <small class="field-error"
                            *ngIf="addForm.get('rfidTag')?.invalid && addForm.get('rfidTag')?.touched">
                            Le tag RFID est obligatoire.
                        </small>
                    </div>

                </div>
            </form>

            <ng-template pTemplate="footer">
                <p-button label="Annuler" icon="pi pi-times" [text]="true"
                    (click)="showAddDialog = false" [disabled]="saving">
                </p-button>
                <p-button label="Créer l'employé" icon="pi pi-check"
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

                    <!-- Prénom -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Prénom <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="firstName" />
                        <small class="field-error"
                            *ngIf="editForm.get('firstName')?.invalid && editForm.get('firstName')?.touched">
                            Le prénom est obligatoire.
                        </small>
                    </div>

                    <!-- Nom -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Nom <span class="text-red-500">*</span></label>
                        <input pInputText formControlName="lastName" />
                        <small class="field-error"
                            *ngIf="editForm.get('lastName')?.invalid && editForm.get('lastName')?.touched">
                            Le nom est obligatoire.
                        </small>
                    </div>

                    <!-- Téléphone -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Téléphone</label>
                        <input pInputText formControlName="phone" placeholder="+213 …" />
                    </div>

                    <!-- Rôle -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Rôle <span class="text-red-500">*</span></label>
                        <p-select
                            formControlName="role"
                            [options]="roleOptions"
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Sélectionner un rôle"
                            [style]="{width:'100%'}">
                        </p-select>
                        <small class="field-error"
                            *ngIf="editForm.get('role')?.invalid && editForm.get('role')?.touched">
                            Le rôle est obligatoire.
                        </small>
                    </div>

                </div>
            </form>

            <ng-template pTemplate="footer">
                <p-button label="Annuler" icon="pi pi-times" [text]="true"
                    (click)="showEditDialog = false" [disabled]="saving">
                </p-button>
                <p-button label="Enregistrer" icon="pi pi-save"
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

                <!-- Nouveau mot de passe -->
                <div class="flex flex-col gap-1">
                    <label class="font-medium text-sm">Nouveau mot de passe <span class="text-red-500">*</span></label>
                    <p-password
                        formControlName="newPassword"
                        placeholder="Min. 8 caractères"
                        [toggleMask]="true"
                        [feedback]="true"
                        promptLabel="Entrez un mot de passe"
                        weakLabel="Faible"
                        mediumLabel="Moyen"
                        strongLabel="Fort">
                    </p-password>
                    <small class="field-error"
                        *ngIf="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched">
                        Mot de passe obligatoire (min. 8 caractères).
                    </small>
                </div>

                <!-- Confirmer -->
                <div class="flex flex-col gap-1">
                    <label class="font-medium text-sm">Confirmer le mot de passe <span class="text-red-500">*</span></label>
                    <p-password
                        formControlName="confirmNewPassword"
                        placeholder="Répéter le mot de passe"
                        [toggleMask]="true"
                        [feedback]="false">
                    </p-password>
                    <small class="field-error"
                        *ngIf="passwordForm.get('confirmNewPassword')?.touched && passwordForm.errors?.['passwordsMismatch']">
                        Les mots de passe ne correspondent pas.
                    </small>
                    <small class="field-error"
                        *ngIf="passwordForm.get('confirmNewPassword')?.invalid && passwordForm.get('confirmNewPassword')?.touched && !passwordForm.errors?.['passwordsMismatch']">
                        La confirmation est obligatoire.
                    </small>
                </div>

            </form>

            <ng-template pTemplate="footer">
                <p-button label="Annuler" icon="pi pi-times" [text]="true"
                    (click)="showPasswordDialog = false" [disabled]="saving">
                </p-button>
                <p-button label="Changer le mot de passe" icon="pi pi-lock"
                    severity="warn"
                    (click)="submitChangePassword()"
                    [loading]="saving"
                    [disabled]="passwordForm.invalid || saving">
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
    selectedUser: any = null;

    roleOptions: RoleOption[] = [];

    // ─── Forms ────────────────────────────────────────────────────────────────
    addForm!: FormGroup;
    editForm!: FormGroup;
    passwordForm!: FormGroup;

    // ─── DI ───────────────────────────────────────────────────────────────────
    private http = inject(HttpClient);
    private fb = inject(FormBuilder);
    private messageService = inject(MessageService);

    private readonly API_URL = 'http://localhost:5219/neogest/api/user';

    // ─── Lifecycle ────────────────────────────────────────────────────────────
    ngOnInit(): void {
        this.buildForms();
        this.loadUsers();
        this.loadRoles();
    }

    // ─── Load roles ───────────────────────────────────────────────────────────
    loadRoles(): void {
        this.http.get<{ id: string; name: string; isEnabled: boolean }[]>(`${this.API_URL}/roles`).subscribe({
            next: (roles) => {
                this.roleOptions = roles
                    .filter(r => r.isEnabled)
                    .map(r => ({ label: r.name, value: r.id }));
            },
            error: () => this.toast('warn', 'Attention', 'Impossible de charger la liste des rôles.')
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
            role: ['', Validators.required],
            rfidTag: ['', Validators.required]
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
                this.toast('error', 'Erreur', 'Impossible de charger les utilisateurs.');
                this.loading = false;
            }
        });
    }

    // ─── Toggle status ─────────────────────────────────────────────────────
    toggleUserStatus(user: any): void {
        this.http.patch(`${this.API_URL}/${user.id}/status?canLogin=${user.canLogin}`, {}).subscribe({
            next: (res: any) => this.toast('success', 'Statut mis à jour', res.message),
            error: () => {
                user.canLogin = !user.canLogin;
                this.toast('error', 'Erreur', 'Impossible de modifier le statut.');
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
            rfid_Tag: v.rfidTag
        };

        this.saving = true;
        this.http.post<any>(`${this.API_URL}/AddEmployee`, payload).subscribe({
            next: (res) => {
                this.toast('success', 'Succès', res.message ?? 'Utilisateur créé avec succès.');
                this.showAddDialog = false;
                this.loadUsers();
            },
            error: (err) => {
                const msg = err.error?.message ?? 'Échec de la création de l\'utilisateur.';
                this.toast('error', 'Erreur', msg);
            },
            complete: () => { this.saving = false; }
        });
    }

    // ─── EDIT dialog ──────────────────────────────────────────────────────────
    openEditDialog(user: any): void {
        this.selectedUser = user;
        // Trouver l'id du rôle correspondant au nom du rôle actuel de l'utilisateur
        const matchedRole = this.roleOptions.find(r => r.label === user.role);
        this.editForm.setValue({
            firstName: user.firstName ?? '',
            lastName: user.lastName ?? '',
            phone: user.phone ?? '',
            role: matchedRole?.value ?? ''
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
                this.toast('success', 'Succès', res.message ?? 'Informations mises à jour.');
                this.showEditDialog = false;
                this.loadUsers();
            },
            error: (err) => {
                const msg = err.error?.message ?? 'Impossible de modifier l\'utilisateur.';
                this.toast('error', 'Erreur', msg);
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
                this.toast('success', 'Succès', res.message ?? 'Mot de passe modifié.');
                this.showPasswordDialog = false;
            },
            error: (err) => {
                const msg = err.error?.message ?? 'Impossible de changer le mot de passe.';
                this.toast('error', 'Erreur', msg);
            },
            complete: () => { this.saving = false; }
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
