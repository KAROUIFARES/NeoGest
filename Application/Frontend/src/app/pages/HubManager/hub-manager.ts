import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';

import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-hub-agents',
    standalone: true,
    imports: [CommonModule, TableModule, ToastModule, TagModule],
    providers: [MessageService],
    template: `
        <div class="card mb-4">
            <h2 class="text-2xl font-semibold mb-4">Hub Agents Dashboard</h2>
            <p-toast></p-toast>
            
            <h3 class="text-xl font-medium mt-4 mb-2">Agent List (HubAgent)</h3>
            <p-table [value]="agents" [loading]="loadingAgents" responsiveLayout="scroll" [rowHover]="true">
                <ng-template pTemplate="header">
                    <tr>
                        <th pSortableColumn="firstName">Name <p-sortIcon field="firstName"></p-sortIcon></th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th style="width:11rem">Attendance</th>
                    </tr>
                </ng-template>
                <ng-template pTemplate="body" let-agent>
                    <tr>
                        <td class="font-medium">{{agent.firstName}} {{agent.lastName}}</td>
                        <td>{{agent.email}}</td>
                        <td>{{agent.phone || '—'}}</td>
                        <td>
                            <p-tag
                                [value]="agent.isClockedIn ? 'Present' : 'Absent'"
                                [severity]="agent.isClockedIn ? 'success' : 'secondary'"
                                [rounded]="true"
                                icon="pi pi-map-marker">
                            </p-tag>
                        </td>
                    </tr>
                </ng-template>
                <ng-template pTemplate="emptymessage">
                    <tr><td colspan="4" class="text-center py-6 text-gray-400">No agents found.</td></tr>
                </ng-template>
            </p-table>
        </div>
    `
})
export class HubAgents implements OnInit {
    agents: any[] = [];
    loadingAgents = true;
    private API_URL_USER = 'http://localhost:5219/neogest/api/user';
    private http = inject(HttpClient);

    constructor(private messageService: MessageService) {}

    /**
     * Component initialization hook.
     */
    ngOnInit() {
        this.loadAgents();
    }

    /**
     * Fetches the list of HubAgent employees from the UserOrchestration backend API.
     */
    loadAgents() {
        this.loadingAgents = true;
        this.http.get<any>(`${this.API_URL_USER}/hubagents`).subscribe({
            next: (res) => { this.agents = res.data ?? res; this.loadingAgents = false; },
            error: () => {
                this.messageService.add({severity: 'error', summary: 'Error', detail: 'Could not load agents.'});
                this.loadingAgents = false;
            }
        });
    }
}
