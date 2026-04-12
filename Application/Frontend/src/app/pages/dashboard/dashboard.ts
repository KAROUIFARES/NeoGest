import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { AuthService } from '../service/auth.service';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../api-config';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule, TagModule, TableModule, DialogModule],
    styles: [`
        .stat-card {
            border-radius: 12px;
            padding: 1.5rem;
            display: flex;
            align-items: center;
            gap: 1.2rem;
            height: 100%;
            box-sizing: border-box;
        }
        .stat-icon {
            width: 56px; height: 56px;
            border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 1.6rem;
            flex-shrink: 0;
        }
        .stat-value { font-size: 2rem; font-weight: 700; line-height: 1; }
        .stat-label { font-size: 0.85rem; color: var(--text-color-secondary); }
        .stats-row {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
            align-items: stretch;
        }
        .stats-row > * { display: flex; flex-direction: column; }
    `],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <!-- GENERAL HEADER -->
            <div class="col-span-12">
                <div class="card mb-0">
                    <div class="flex justify-between items-start">
                        <div>
                            <span class="block text-surface-500 font-medium mb-1">NeoGest Control Center</span>
                            <div class="text-surface-900 font-bold text-2xl mb-2">Welcome back, {{ userName || userRole || 'User' }} 👋</div>
                            <div class="flex items-center gap-3 flex-wrap">
                                <p-tag [value]="userRole || 'User'" [severity]="getRoleSeverityDash(userRole)" [rounded]="true"></p-tag>
                                <span class="text-surface-400 text-sm">
                                    <i class="pi pi-calendar mr-1"></i>{{ today }}
                                </span>
                                <span class="text-surface-400 text-sm" *ngIf="totalUsers > 0">
                                    <i class="pi pi-chart-bar mr-1"></i>Attendance rate:
                                    <strong [class.text-green-500]="attendanceRate >= 80" [class.text-orange-500]="attendanceRate < 80 && attendanceRate >= 50" [class.text-red-500]="attendanceRate < 50">
                                        {{ attendanceRate }}%
                                    </strong>
                                </span>
                                <span class="text-surface-300 text-xs">
                                    <i class="pi pi-refresh mr-1"></i>Auto-refresh every 5s
                                </span>
                                <span class="flex items-center gap-1.5 px-2 py-1 bg-green-50 text-green-600 rounded border border-green-100 text-[10px] uppercase font-bold tracking-wider">
                                    <span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                    System Active
                                </span>
                            </div>
                        </div>
                        <div class="flex items-center justify-center bg-blue-100 rounded-border" style="width: 2.5rem; height: 2.5rem">
                            <i class="pi pi-home text-blue-500 !text-xl"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ══════════════════════ ADMIN SECTION ══════════════════════ -->
            <ng-container *ngIf="userRole === 'Admin'">

                <!-- Quick Actions -->
                <div class="col-span-12 lg:col-span-4">
                    <div class="card h-full">
                        <h5 class="m-0 text-xl font-semibold mb-3">System Administration</h5>
                        <p class="text-surface-600 mb-6">Manage user accounts, assign RFID badges and control staff roles.</p>
                        <div class="flex gap-3 flex-wrap">
                            <p-button label="Manage Users" icon="pi pi-users" routerLink="/usermanag"></p-button>
                            <p-button label="Manage Roles" icon="pi pi-shield" severity="secondary" routerLink="/rolemanag" [outlined]="true"></p-button>
                        </div>
                    </div>
                </div>

                <!-- Stats Card (single box) -->
                <div class="col-span-12 lg:col-span-8">
                    <div class="card h-full flex items-center justify-around" style="gap:0">
                        <!-- Total -->
                        <div class="flex items-center gap-4 flex-1 justify-center">
                            <div class="stat-icon" style="background:#dbeafe">
                                <i class="pi pi-users" style="color:#1d4ed8;font-size:1.4rem"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color:#1d4ed8">{{ totalUsers }}</div>
                                <div class="stat-label">Total Employees</div>
                            </div>
                        </div>
                        <!-- Divider -->
                        <div style="width:1px;height:60px;background:var(--surface-200)"></div>
                        <!-- Present -->
                        <div class="flex items-center gap-4 flex-1 justify-center">
                            <div class="stat-icon" style="background:#dcfce7">
                                <i class="pi pi-check-circle" style="color:#15803d;font-size:1.4rem"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color:#15803d">{{ presentUsers }}</div>
                                <div class="stat-label">Present</div>
                            </div>
                        </div>
                        <!-- Divider -->
                        <div style="width:1px;height:60px;background:var(--surface-200)"></div>
                        <!-- Absent -->
                        <div class="flex items-center gap-4 flex-1 justify-center">
                            <div class="stat-icon" style="background:#fed7aa">
                                <i class="pi pi-times-circle" style="color:#c2410c;font-size:1.4rem"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color:#c2410c">{{ absentUsers }}</div>
                                <div class="stat-label">Absent</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Present employees list -->
                <div class="col-span-12">
                    <div class="card">
                        <div class="flex items-center justify-between mb-4">
                            <h5 class="m-0 font-semibold text-lg">
                                <i class="pi pi-map-marker text-green-500 mr-2"></i>
                                Employees Currently Present
                            </h5>
                            <p-tag [value]="presentUsers + ' online'" severity="success" [rounded]="true"></p-tag>
                        </div>
                        <p-table [value]="presentList" [rows]="8" [paginator]="presentList.length > 8" responsiveLayout="scroll">
                            <ng-template pTemplate="header">
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-user>
                                <tr>
                                    <td class="font-medium">{{ user.firstName }} {{ user.lastName }}</td>
                                    <td>{{ user.email }}</td>
                                    <td><p-tag [value]="user.role" severity="info" [rounded]="true"></p-tag></td>
                                    <td><p-tag value="Present" severity="success" icon="pi pi-check" [rounded]="true"></p-tag></td>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="emptymessage">
                                <tr><td colspan="4" class="text-center py-6 text-surface-400">No employees are currently present.</td></tr>
                            </ng-template>
                        </p-table>
                    </div>
                </div>
            </ng-container>

            <!-- ══════════════════════ HUBMANAGER SECTION ══════════════════════ -->
            <ng-container *ngIf="userRole === 'HubManager'">

                <!-- Quick Actions -->
                <div class="col-span-12 lg:col-span-4">
                    <div class="card h-full">
                        <h5 class="m-0 text-xl font-semibold mb-3">Warehouse Management</h5>
                        <p class="text-surface-600 mb-6">Select a quick action to view real-time inventory or check agent attendance.</p>
                        <div class="flex gap-3 flex-wrap">
                            <p-button label="Manage Products" icon="pi pi-box" routerLink="/productmanag" severity="info"></p-button>
                            <p-button label="Agent Attendance" icon="pi pi-id-card" severity="secondary" routerLink="/hubagents" [outlined]="true"></p-button>
                        </div>
                    </div>
                </div>

                <!-- Stats Card (single box) -->
                <div class="col-span-12 lg:col-span-8">
                    <div class="card h-full flex items-center justify-around" style="gap:0">
                        <!-- Total -->
                        <div class="flex items-center gap-4 flex-1 justify-center">
                            <div class="stat-icon" style="background:#dbeafe">
                                <i class="pi pi-users" style="color:#1d4ed8;font-size:1.4rem"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color:#1d4ed8">{{ totalUsers }}</div>
                                <div class="stat-label">Total Agents</div>
                            </div>
                        </div>
                        <!-- Divider -->
                        <div style="width:1px;height:60px;background:var(--surface-200)"></div>
                        <!-- Present -->
                        <div class="flex items-center gap-4 flex-1 justify-center">
                            <div class="stat-icon" style="background:#dcfce7">
                                <i class="pi pi-check-circle" style="color:#15803d;font-size:1.4rem"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color:#15803d">{{ presentUsers }}</div>
                                <div class="stat-label">Present</div>
                            </div>
                        </div>
                        <!-- Divider -->
                        <div style="width:1px;height:60px;background:var(--surface-200)"></div>
                        <!-- Absent -->
                        <div class="flex items-center gap-4 flex-1 justify-center">
                            <div class="stat-icon" style="background:#fed7aa">
                                <i class="pi pi-times-circle" style="color:#c2410c;font-size:1.4rem"></i>
                            </div>
                            <div>
                                <div class="stat-value" style="color:#c2410c">{{ absentUsers }}</div>
                                <div class="stat-label">Absent</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Present agents list with history button -->
                <div class="col-span-12">
                    <div class="card">
                        <div class="flex items-center justify-between mb-4">
                            <h5 class="m-0 font-semibold text-lg">
                                <i class="pi pi-map-marker text-green-500 mr-2"></i>
                                Agents Currently Present
                            </h5>
                            <p-tag [value]="presentUsers + ' online'" severity="success" [rounded]="true"></p-tag>
                        </div>
                        <p-table [value]="allAgents" [rows]="8" [paginator]="allAgents.length > 8" responsiveLayout="scroll">
                            <ng-template pTemplate="header">
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Status</th>
                                    <th style="width:8rem">History</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-agent>
                                <tr>
                                    <td class="font-medium">{{ agent.firstName }} {{ agent.lastName }}</td>
                                    <td>{{ agent.email }}</td>
                                    <td>{{ agent.phone || '—' }}</td>
                                    <td>
                                        <p-tag
                                            [value]="agent.isClockedIn ? 'Present' : 'Absent'"
                                            [severity]="agent.isClockedIn ? 'success' : 'secondary'"
                                            [rounded]="true">
                                        </p-tag>
                                    </td>
                                    <td>
                                        <p-button
                                            icon="pi pi-clock"
                                            [rounded]="true" [text]="true"
                                            severity="info"
                                            pTooltip="View attendance history"
                                            (onClick)="openHistory(agent)">
                                        </p-button>
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="emptymessage">
                                <tr><td colspan="5" class="text-center py-6 text-surface-400">No agents found.</td></tr>
                            </ng-template>
                        </p-table>
                    </div>
                </div>

                <!-- History Dialog -->
                <p-dialog
                    [(visible)]="showHistoryDialog"
                    [header]="'Historique — ' + (selectedAgent?.firstName || '') + ' ' + (selectedAgent?.lastName || '')"
                    [modal]="true"
                    [style]="{width: '600px'}"
                    [draggable]="false"
                    [resizable]="false">
                    <p-table [value]="attendanceHistory" [rows]="6" [paginator]="attendanceHistory.length > 6" responsiveLayout="scroll">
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
                            <tr><td colspan="2" class="text-center py-4 text-surface-400">No attendance records found.</td></tr>
                        </ng-template>
                    </p-table>
                    <ng-template pTemplate="footer">
                        <p-button label="Close" icon="pi pi-times" [text]="true" (onClick)="showHistoryDialog = false"></p-button>
                    </ng-template>
                </p-dialog>
            </ng-container>

            <!-- WAREHOUSE MANAGER SECTION -->
            <div class="col-span-12 lg:col-span-6" *ngIf="userRole === 'ManagerEntrepot'">
                <div class="card h-full">
                    <h5 class="m-0 text-xl font-semibold mb-3">Your Stock</h5>
                    <p class="text-surface-600 mb-6">Quickly access your product database, add items and manage the warehouse.</p>
                    <div class="flex gap-3">
                        <p-button label="Manage Products" icon="pi pi-box" routerLink="/productmanag" severity="info"></p-button>
                    </div>
                </div>
            </div>

            <!-- AGENT SECTION -->
            <div class="col-span-12" *ngIf="userRole === 'HubAgent' || userRole === 'AgentEntrepot'">
                <div class="card">
                    <h5 class="m-0 text-xl font-semibold mb-3">My Agent Dashboard</h5>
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
export class Dashboard implements OnInit, OnDestroy {
    userRole: string | null = null;
    totalUsers = 0;
    presentUsers = 0;
    absentUsers = 0;
    presentList: any[] = [];
    allAgents: any[] = [];

    showHistoryDialog = false;
    selectedAgent: any = null;
    attendanceHistory: any[] = [];

    userName = '';
    today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    attendanceRate = 0;

    private authService = inject(AuthService);
    private http = inject(HttpClient);
    private intervalId: any;

    private readonly API_URL = `${API_BASE_URL}/neogest/api/user`;
    private readonly POINTAGE_URL = `${API_BASE_URL}/neogest/api/pointage`;

    ngOnInit() {
        this.userRole = this.authService.getRole();
        // Try to get user name from stored user data
        this.userName = this.authService.getUserName() || ''; 
        this.loadStats();
        this.intervalId = setInterval(() => this.loadStats(), 5000);
    }

    ngOnDestroy() {
        if (this.intervalId) clearInterval(this.intervalId);
    }

    loadStats() {
        if (this.userRole === 'Admin') {
            this.http.get<any>(`${this.API_URL}/users`).subscribe({
                next: (data) => {
                    const users = data.data ?? data;
                    this.totalUsers = users.length;
                    this.presentList = users.filter((u: any) => u.isClockedIn);
                    this.presentUsers = this.presentList.length;
                    this.absentUsers = this.totalUsers - this.presentUsers;
                    this.calculateRate();
                }
            });
        } else if (this.userRole === 'HubManager') {
            this.http.get<any>(`${this.API_URL}/hubagents`).subscribe({
                next: (data) => {
                    const agents = data.data ?? data;
                    this.allAgents = agents;
                    this.totalUsers = agents.length;
                    this.presentList = agents.filter((a: any) => a.isClockedIn);
                    this.presentUsers = this.presentList.length;
                    this.absentUsers = this.totalUsers - this.presentUsers;
                    this.calculateRate();
                }
            });
        }
    }

    calculateRate() {
        if (this.totalUsers > 0) {
            this.attendanceRate = Math.round((this.presentUsers / this.totalUsers) * 100);
        } else {
            this.attendanceRate = 0;
        }
    }

    openHistory(agent: any) {
        this.selectedAgent = agent;
        this.attendanceHistory = [];
        this.showHistoryDialog = true;
        this.http.get<any[]>(`${this.POINTAGE_URL}/history/${agent.id}`).subscribe({
            next: (logs) => { this.attendanceHistory = logs || []; },
            error: () => { this.attendanceHistory = []; }
        });
    }

    getRoleSeverityDash(role: string | null): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | undefined {
        switch (role) {
            case 'Admin'      : return 'danger';
            case 'HubManager' : return 'warn';
            case 'HubAgent'   : return 'info';
            default           : return 'secondary';
        }
    }
}
