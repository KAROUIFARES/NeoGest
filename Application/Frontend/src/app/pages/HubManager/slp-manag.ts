import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { SLPService, SLP } from '../service/slp.service';

@Component({
    selector: 'app-slp-manag',
    standalone: true,
    imports: [
        CommonModule, 
        FormsModule, 
        TableModule, 
        ButtonModule, 
        InputTextModule, 
        DialogModule, 
        ToastModule, 
        TagModule,
        ToggleSwitchModule
    ],
    providers: [MessageService],
    template: `
        <div class="card mb-4">
            <p-toast></p-toast>
            <div class="flex justify-between items-center mb-4">
                <div class="flex flex-col">
                    <h2 class="text-2xl font-bold text-gray-800">Smart Location Pickers (SLP)</h2>
                    <p class="text-gray-500 text-sm">Gérez vos modules de localisation physique (Phase Mock UI)</p>
                </div>
                <p-button label="Ajouter SLP" icon="pi pi-plus" severity="primary" (onClick)="openNew()"></p-button>
            </div>

            <p-table [value]="slps" [rowHover]="true" responsiveLayout="scroll" styleClass="p-datatable-sm">
                <ng-template pTemplate="header">
                    <tr>
                        <th style="width: 15rem">Nom</th>
                        <th>Adresse IP</th>
                        <th>Pins</th>
                        <th>Status</th>
                        <th>Action</th>
                        <th style="width: 5rem"></th>
                    </tr>
                </ng-template>
                <ng-template pTemplate="body" let-slp>
                    <tr [ngClass]="{'opacity-60 bg-gray-50': !slp.isActive}">
                        <td class="font-semibold">{{slp.name}}</td>
                        <td>
                            <div class="flex items-center gap-2">
                                <i class="pi pi-wifi text-blue-500"></i>
                                <code>{{slp.ipAddress}}</code>
                            </div>
                        </td>
                        <td>
                            <p-tag [value]="slp.availablePins + ' / ' + slp.totalPins" [severity]="getPinSeverity(slp)"></p-tag>
                        </td>
                        <td>
                            <p-tag [value]="slp.isActive ? 'ACTIF' : 'INACTIF'" [severity]="slp.isActive ? 'success' : 'danger'" [rounded]="true"></p-tag>
                        </td>
                        <td>
                            <div class="flex items-center gap-2">
                                <span class="text-xs font-medium text-gray-500">{{ slp.isActive ? 'Activé' : 'Désactivé' }}</span>
                                <p-toggleswitch [(ngModel)]="slp.isActive" (onChange)="toggleStatus(slp)"></p-toggleswitch>
                            </div>
                        </td>
                        <td>
                            <p-button icon="pi pi-trash" severity="danger" [text]="true" (onClick)="deleteSLP(slp)"></p-button>
                        </td>
                    </tr>
                </ng-template>
                <ng-template pTemplate="emptymessage">
                    <tr><td colspan="6" class="text-center py-10 text-gray-400">
                        <i class="pi pi-info-circle text-4xl mb-3"></i>
                        <p>Aucun SLP trouvé. Utilisez "Ajouter SLP" pour commencer.</p>
                    </td></tr>
                </ng-template>
            </p-table>
        </div>

        <p-dialog [(visible)]="slpDialog" [style]="{width: '450px'}" header="Nouveau Module SLP" [modal]="true" class="p-fluid">
            <ng-template pTemplate="content">
                <div class="grid gap-4 mt-2">
                    <div class="field">
                        <label for="name" class="font-bold text-sm block mb-1">Nom du Rayon / Zone</label>
                        <input type="text" pInputText id="name" [(ngModel)]="newSlp.name" required autofocus placeholder="Ex: Rayon A - Sud" />
                    </div>
                    <div class="field">
                        <label for="ip" class="font-bold text-sm block mb-1">Adresse IP (Fixe)</label>
                        <div class="p-inputgroup">
                            <span class="p-inputgroup-addon"><i class="pi pi-wifi"></i></span>
                            <input type="text" pInputText id="ip" [(ngModel)]="newSlp.ipAddress" required placeholder="192.168.1.100" />
                            <button type="button" pButton icon="pi pi-usb" label="Détecter USB" class="p-button-info" (click)="detectViaUsb()" pTooltip="Détecter l'IP via câble USB"></button>
                        </div>
                    </div>
                    <div class="field">
                        <label for="pins" class="font-bold text-sm block mb-1">Nombre de Canaux (Pins)</label>
                        <input type="number" pInputText id="pins" [(ngModel)]="newSlp.totalPins" />
                        <small class="text-gray-400">Par défaut: 16 pins pour multiplexeur standard.</small>
                    </div>

                    <!-- Debug Section -->
                    <div *ngIf="debugStream" class="mt-4">
                        <label class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 block">Flux USB (Logs Temps Réel)</label>
                        <div class="p-2 bg-black text-green-400 font-mono text-xs rounded border border-gray-700 overflow-y-auto max-h-32 whitespace-pre-wrap">
                            {{debugStream}}
                        </div>
                    </div>
                </div>
                <div class="mt-6 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 text-xs">
                    <i class="pi pi-exclamation-triangle mr-1"></i>
                    <strong>Phase Mock :</strong> Les données sont sauvegardées localement en mémoire pour cette session.
                </div>
            </ng-template>

            <ng-template pTemplate="footer">
                <p-button label="Annuler" icon="pi pi-times" [text]="true" severity="secondary" (onClick)="hideDialog()"></p-button>
                <p-button label="Enregistrer" icon="pi pi-check" severity="success" (onClick)="saveSLP()"></p-button>
            </ng-template>
        </p-dialog>
    `
})
export class SlpManag implements OnInit {
    slps: SLP[] = [];
    slpDialog = false;
    newSlp: any = { name: '', ipAddress: '', totalPins: 16 };
    debugStream = ''; // Real-time USB activity log
    
    private slpService = inject(SLPService);
    private messageService = inject(MessageService);

    ngOnInit() {
        this.loadSLPs();
    }

    loadSLPs() {
        this.slpService.getSLPs().subscribe({
            next: (data) => this.slps = data,
            error: () => this.messageService.add({severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les données mock.'})
        });
    }

    openNew() {
        this.newSlp = { name: '', ipAddress: '', totalPins: 16 };
        this.debugStream = '';
        this.slpDialog = true;
    }

    hideDialog() {
        this.slpDialog = false;
    }

    /**
     * Stable Hybrid USB Discovery with Real-time Debugging
     */
    async detectViaUsb() {
        if (!('serial' in navigator)) {
            this.messageService.add({severity: 'error', summary: 'Non supporté', detail: 'Utilisez Chrome ou Edge.'});
            return;
        }

        let port: any;
        this.debugStream = 'Initialisation...';

        try {
            port = await (navigator as any).serial.requestPort();
            await port.open({ baudRate: 115200 });

            // SAFE RUN MODE: Liberates reset lines to exit bootloader if stuck
            await port.setSignals({ dataTerminalReady: true, requestToSend: true });
            await new Promise(resolve => setTimeout(resolve, 200));
            await port.setSignals({ dataTerminalReady: false, requestToSend: false });
            
            this.messageService.add({severity: 'info', summary: 'Connecté', detail: 'Mode Safe Run activé.'});
            this.debugStream = 'Connecté. Si le message "waiting for download" persiste, appuyez sur le bouton RST/EN de la carte.\n---\n';
            
            const encoder = new TextEncoder();
            const decoder = new TextDecoder();
            const writer = port.writable.getWriter();
            const reader = port.readable.getReader();

            let buffer = '';
            let found = false;
            const startTime = Date.now();
            const MAX_WAIT = 15000; 

            // Active Query every 3s in parallel to reading
            const queryInterval = setInterval(() => {
                if (!found) {
                    writer.write(encoder.encode('?')).catch(() => {});
                    console.log('Sending hybrid query "?"');
                }
            }, 3000);

            try {
                // Continuous reliable reading loop
                while (Date.now() - startTime < MAX_WAIT && !found) {
                    const { value, done } = await reader.read();
                    if (done) break;
                    if (value) {
                        const chunk = decoder.decode(value);
                        buffer += chunk;
                        this.debugStream += chunk;
                        
                        // Keeps only last 500 chars for display
                        if (this.debugStream.length > 500) this.debugStream = this.debugStream.slice(-500);

                        // Capture Protocol: IP:, IP=, IP address: or [NEOGEST...]
                        const match = buffer.match(/(?:IP:|IP=|IP address:\s*|NEOGEST_SLP_IP:|\s+)([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})/i);
                        
                        if (match && match[1]) {
                            const ip = match[1];
                            if (ip !== '0.0.0.0' && !ip.startsWith('255.')) {
                                this.newSlp.ipAddress = ip;
                                this.messageService.add({severity: 'success', summary: 'Capture Réussie', detail: `IP: ${ip}`});
                                found = true;
                            }
                        }
                    }
                }
            } finally {
                clearInterval(queryInterval);
                reader.releaseLock();
                writer.releaseLock();
            }

            if (!found) {
                this.messageService.add({severity: 'warn', summary: 'Timeout', detail: 'Aucune adresse IP détectée. Observez la console debug ci-dessous.'});
            }

        } catch (err: any) {
            console.error('USB Err:', err);
            if (err.name !== 'NotFoundError') {
                this.messageService.add({severity: 'error', summary: 'Port USB', detail: err.message || 'Erreur inconnue'});
            }
        } finally {
            if (port) {
                try { await port.close(); } catch(e) {}
            }
        }
    }

    saveSLP() {
        if (this.newSlp.name && this.newSlp.ipAddress) {
            this.slpService.createSLP(this.newSlp).subscribe({
                next: () => {
                    this.messageService.add({severity: 'success', summary: 'Succès', detail: 'SLP ajouté dans la base de données'});
                    this.loadSLPs();
                    this.slpDialog = false;
                }
            });
        }
    }

    toggleStatus(slp: SLP) {
        this.slpService.toggleStatus(slp.id).subscribe(() => {
            const statusStr = slp.isActive ? 'activé' : 'désactivé';
            this.messageService.add({severity: 'info', summary: 'Status Changé', detail: `Le SLP est maintenant ${statusStr}`});
        });
    }

    deleteSLP(slp: SLP) {
        this.slpService.deleteSLP(slp.id).subscribe({
            next: () => {
                this.messageService.add({severity: 'success', summary: 'Succès', detail: 'SLP supprimé de la base de données'});
                this.loadSLPs();
            }
        });
    }

    getPinSeverity(slp: SLP) {
        if (!slp.availablePins || slp.availablePins === 0) return 'danger';
        if (slp.availablePins < 5) return 'warning';
        return 'success';
    }
}
