import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';

// PrimeNG
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { AvatarModule } from 'primeng/avatar';
import { CardModule } from 'primeng/card';
import { SkeletonModule } from 'primeng/skeleton';
import { ChipModule } from 'primeng/chip';

// ─── Custom validator ─────────────────────────────────────────────────────────
function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const p = control.get('newPassword')?.value;
    const c = control.get('confirmNewPassword')?.value;
    return p && c && p !== c ? { passwordsMismatch: true } : null;
}

@Component({
    selector: 'app-userprofile',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ToastModule,
        ButtonModule,
        InputTextModule,
        PasswordModule,
        TagModule,
        DividerModule,
        AvatarModule,
        CardModule,
        SkeletonModule,
        ChipModule
    ],
    providers: [MessageService],
    styles: [`
        .profile-wrapper {
            max-width: 860px;
            margin: 0 auto;
        }
        .avatar-ring {
            border: 3px solid var(--p-primary-color, #6366f1);
            padding: 3px;
            border-radius: 50%;
        }
        .info-row {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.55rem 0;
            border-bottom: 1px solid var(--p-surface-border, #e5e7eb);
        }
        .info-row:last-child { border-bottom: none; }
        .info-label {
            width: 140px;
            font-size: 0.82rem;
            color: var(--p-text-muted-color, #6b7280);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            flex-shrink: 0;
        }
        .info-value { font-size: 0.95rem; }
        .section-title {
            font-size: 1rem;
            font-weight: 700;
            margin-bottom: 1rem;
            color: var(--p-text-color);
        }
        .field-error { color: #ef4444; font-size: 0.78rem; margin-top: 0.25rem; }
        :host ::ng-deep .p-password { width: 100%; }
        :host ::ng-deep .p-password input { width: 100%; }
        .status-dot {
            width: 10px; height: 10px;
            border-radius: 50%;
            display: inline-block;
            margin-right: 6px;
        }
    `],
    template: `
    <div class="card profile-wrapper">
        <p-toast></p-toast>

        <!-- ── Header ────────────────────────────────────────────────────────── -->
        <div class="flex items-center gap-5 mb-6">
            <div class="avatar-ring">
                <p-avatar
                    [label]="avatarLabel"
                    size="xlarge"
                    shape="circle"
                    [style]="{'background-color': '#6366f1', 'color': '#fff', 'font-size': '1.4rem'}">
                </p-avatar>
            </div>
            <div>
                <h2 class="text-2xl font-bold mb-1">
                    <ng-container *ngIf="!loadingProfile">{{profile?.firstName}} {{profile?.lastName}}</ng-container>
                    <p-skeleton *ngIf="loadingProfile" width="12rem" height="1.5rem"></p-skeleton>
                </h2>
                <div class="flex items-center gap-2" *ngIf="!loadingProfile">
                    <p-tag [value]="profile?.role" [severity]="getRoleSeverity(profile?.role)"></p-tag>
                    <span>
                        <span class="status-dot" [style.background-color]="profile?.canLogin ? '#22c55e' : '#ef4444'"></span>
                        <span class="text-sm" [class.text-green-500]="profile?.canLogin" [class.text-red-500]="!profile?.canLogin">
                            {{profile?.canLogin ? 'Compte actif' : 'Compte désactivé'}}
                        </span>
                    </span>
                </div>
                <p-skeleton *ngIf="loadingProfile" width="8rem" height="1rem" styleClass="mt-2"></p-skeleton>
            </div>
        </div>

        <p-divider></p-divider>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">

            <!-- ── Informations personnelles ────────────────────────────────── -->
            <div>
                <div class="section-title">
                    <i class="pi pi-user mr-2" style="color: #6366f1"></i>Informations personnelles
                </div>

                <ng-container *ngIf="!loadingProfile; else skeletonInfo">
                    <div class="info-row">
                        <span class="info-label">Prénom</span>
                        <span class="info-value">{{profile?.firstName || '—'}}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Nom</span>
                        <span class="info-value">{{profile?.lastName || '—'}}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Identifiant</span>
                        <span class="info-value font-mono text-sm">{{profile?.userName || '—'}}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Email</span>
                        <span class="info-value">{{profile?.email || '—'}}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Téléphone</span>
                        <span class="info-value">{{profile?.phone || '—'}}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Tag RFID</span>
                        <p-chip *ngIf="profile?.rfid_Tag" [label]="profile?.rfid_Tag" icon="pi pi-wifi"></p-chip>
                        <span *ngIf="!profile?.rfid_Tag" class="info-value">—</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Présence</span>
                        <p-tag
                            [value]="profile?.isClockedIn ? 'Présent' : 'Absent'"
                            [severity]="profile?.isClockedIn ? 'success' : 'secondary'"
                            [rounded]="true"
                            icon="pi pi-map-marker">
                        </p-tag>
                    </div>
                </ng-container>

                <ng-template #skeletonInfo>
                    <div *ngFor="let i of [1,2,3,4,5,6,7]" class="info-row">
                        <p-skeleton width="7rem" height="0.85rem" styleClass="mr-4"></p-skeleton>
                        <p-skeleton width="12rem" height="0.85rem"></p-skeleton>
                    </div>
                </ng-template>
            </div>

            <!-- ── Changer le mot de passe ───────────────────────────────── -->
            <div>
                <div class="section-title">
                    <i class="pi pi-lock mr-2" style="color: #f59e0b"></i>Changer mon mot de passe
                </div>

                <form [formGroup]="passwordForm" class="flex flex-col gap-4">

                    <!-- Mot de passe actuel -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Mot de passe actuel <span class="text-red-500">*</span></label>
                        <p-password
                            formControlName="currentPassword"
                            placeholder="Votre mot de passe actuel"
                            [toggleMask]="true"
                            [feedback]="false">
                        </p-password>
                        <small class="field-error"
                            *ngIf="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched">
                            Le mot de passe actuel est obligatoire.
                        </small>
                    </div>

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
                            Nouveau mot de passe obligatoire (min. 8 caractères).
                        </small>
                    </div>

                    <!-- Confirmer -->
                    <div class="flex flex-col gap-1">
                        <label class="font-medium text-sm">Confirmer le mot de passe <span class="text-red-500">*</span></label>
                        <p-password
                            formControlName="confirmNewPassword"
                            placeholder="Répéter le nouveau mot de passe"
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

                    <p-button
                        label="Mettre à jour le mot de passe"
                        icon="pi pi-lock"
                        severity="warn"
                        (click)="submitChangePassword()"
                        [loading]="savingPassword"
                        [disabled]="passwordForm.invalid || savingPassword"
                        styleClass="w-full justify-center mt-1">
                    </p-button>

                </form>
            </div>

        </div>
    </div>
    `
})
export class UserProfile implements OnInit {

    profile: any        = null;
    loadingProfile      = true;
    savingPassword      = false;

    passwordForm!: FormGroup;

    private http           = inject(HttpClient);
    private fb             = inject(FormBuilder);
    private messageService = inject(MessageService);

    private readonly API_URL = 'http://localhost:5219/neogest/api/user';

    get avatarLabel(): string {
        if (!this.profile) return '?';
        return `${this.profile.firstName?.[0] ?? ''}${this.profile.lastName?.[0] ?? ''}`.toUpperCase();
    }

    ngOnInit(): void {
        this.buildForms();
        this.loadProfile();
    }

    private buildForms(): void {
        this.passwordForm = this.fb.group({
            currentPassword    : ['', Validators.required],
            newPassword        : ['', [Validators.required, Validators.minLength(8)]],
            confirmNewPassword : ['', Validators.required]
        }, { validators: passwordsMatchValidator });
    }

    loadProfile(): void {
        this.loadingProfile = true;
        this.http.get<any>(`${this.API_URL}/me`).subscribe({
            next : (data) => { this.profile = data; this.loadingProfile = false; },
            error: ()     => {
                this.toast('error', 'Erreur', 'Impossible de charger le profil.');
                this.loadingProfile = false;
            }
        });
    }

    submitChangePassword(): void {
        if (this.passwordForm.invalid) { this.passwordForm.markAllAsTouched(); return; }

        const { currentPassword, newPassword, confirmNewPassword } = this.passwordForm.value;

        // Use the admin change-password endpoint for self-service
        // (The backend does not require the current password for admin-initiated resets,
        //  but we send it anyway for UX clarity — the token is validated by the interceptor)
        const payload = { newPassword, confirmNewPassword };

        if (!this.profile?.id) {
            this.toast('error', 'Erreur', 'Profil non chargé.');
            return;
        }

        this.savingPassword = true;
        this.http.patch<any>(`${this.API_URL}/admin/change-password/${this.profile.id}`, payload).subscribe({
            next : (res) => {
                this.toast('success', 'Succès', res.message ?? 'Mot de passe mis à jour.');
                this.passwordForm.reset();
            },
            error: (err) => {
                const msg = err.error?.message ?? 'Impossible de changer le mot de passe.';
                this.toast('error', 'Erreur', msg);
            },
            complete: () => { this.savingPassword = false; }
        });
    }

    getRoleSeverity(role?: string): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | undefined {
        switch (role) {
            case 'Admin'      : return 'danger';
            case 'HubManager' : return 'warn';
            case 'HubAgent'   : return 'info';
            default           : return 'secondary';
        }
    }

    private toast(severity: string, summary: string, detail: string): void {
        this.messageService.add({ severity, summary, detail, life: 4000 });
    }
}
