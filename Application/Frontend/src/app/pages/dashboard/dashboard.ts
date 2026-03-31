import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../service/auth.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <!-- GENERAL HEADER -->
            <div class="col-span-12">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-surface-500 font-medium mb-4">Dashboard</span>
                            <div class="text-surface-900 font-medium text-xl">Welcome to NeoGest</div>
                        </div>
                        <div class="flex items-center justify-center bg-blue-100 rounded-border" style="width: 2.5rem; height: 2.5rem">
                            <i class="pi pi-home text-blue-500 !text-xl"></i>
                        </div>
                    </div>
                    <span class="text-green-500 font-medium">Logged in as: </span>
                    <span class="text-surface-500">{{ userRole || 'User' }}</span>
                </div>
            </div>

            <!-- ADMIN SECTION -->
            <div class="col-span-12 lg:col-span-6" *ngIf="userRole === 'Admin'">
                <div class="card h-full">
                    <div class="flex items-center justify-between mb-4">
                        <h5 class="m-0 text-xl font-semibold">System Administration</h5>
                    </div>
                    <p class="text-surface-600 mb-6">Manage user accounts, assign RFID badges and control staff roles.</p>
                    <div class="flex gap-3">
                        <p-button label="Manage Users" icon="pi pi-users" routerLink="/usermanag"></p-button>
                        <p-button label="Manage Roles" icon="pi pi-shield" severity="secondary" routerLink="/rolemanag" [outlined]="true"></p-button>
                    </div>
                </div>
            </div>

            <!-- WAREHOUSE SECTION (HUBMANAGER ONLY) -->
            <div class="col-span-12 lg:col-span-6" *ngIf="userRole === 'HubManager'">
                <div class="card h-full">
                    <div class="flex items-center justify-between mb-4">
                        <h5 class="m-0 text-xl font-semibold">Warehouse Management</h5>
                    </div>
                    <p class="text-surface-600 mb-6">Select a quick action to view real-time inventory or check agent attendance.</p>
                    <div class="flex gap-3">
                        <p-button label="Manage Products" icon="pi pi-box" routerLink="/productmanag" severity="info"></p-button>
                        <p-button label="Agent Attendance" icon="pi pi-id-card" severity="secondary" routerLink="/hubagents" [outlined]="true"></p-button>
                    </div>
                </div>
            </div>

            <!-- WAREHOUSE MANAGER SECTION -->
            <div class="col-span-12 lg:col-span-6" *ngIf="userRole === 'ManagerEntrepot'">
                <div class="card h-full">
                    <div class="flex items-center justify-between mb-4">
                        <h5 class="m-0 text-xl font-semibold">Your Stock</h5>
                    </div>
                    <p class="text-surface-600 mb-6">Quickly access your product database, add items and manage the warehouse.</p>
                    <div class="flex gap-3">
                        <p-button label="Manage Products" icon="pi pi-box" routerLink="/productmanag" severity="info"></p-button>
                    </div>
                </div>
            </div>

            <!-- AGENT SECTION -->
            <div class="col-span-12" *ngIf="userRole === 'HubAgent' || userRole === 'AgentEntrepot'">
                <div class="card">
                    <div class="flex items-center justify-between mb-4">
                        <h5 class="m-0 text-xl font-semibold">My Agent Dashboard</h5>
                    </div>
                    <p class="text-surface-600 mb-4">Welcome! Don't forget to scan your RFID card at the warehouse gate to record your attendance.</p>
                    <div class="flex flex-wrap gap-4 mt-4">
                        <div class="bg-primary-50 p-3 rounded flex items-center justify-center border border-primary-100 w-full sm:w-auto">
                            <i class="pi pi-check-circle text-primary-500 text-2xl"></i>
                            <span class="ml-3 font-bold text-primary-900 text-lg">RFID Scanner: Ready</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
})
export class Dashboard implements OnInit {
    userRole: string | null = null;
    private authService = inject(AuthService);

    ngOnInit() {
        this.userRole = this.authService.getRole();
    }
}
