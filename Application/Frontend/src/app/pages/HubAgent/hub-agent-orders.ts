import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { OrderService } from '../service/order.service';

interface OrderItem {
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    warehouseAddress: string;
}

interface Order {
    id: string;
    orderNumber: string;
    createdDate: string;
    totalPrice: number;
    firstName: string;
    lastName: string;
    status: string;
    items: OrderItem[];
    preparationRemark?: string;
}

@Component({
    selector: 'app-hub-agent-orders',
    standalone: true,
    imports: [CommonModule, FormsModule, TableModule, ToastModule, ButtonModule, TagModule, TabsModule],
    providers: [MessageService],
    template: `
        <div class="card">
            <h2 class="text-2xl font-semibold mb-4">Commandes à Préparer</h2>
            <p-toast></p-toast>
            
            <p-tabs [value]="0">
                <p-tablist>
                    <p-tab [value]="0">À préparer</p-tab>
                    <p-tab [value]="1">Préparé</p-tab>
                </p-tablist>
                <p-tabpanels>
                    <p-tabpanel [value]="0">
                        <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getOrdersToPrepare() }"></ng-container>
                    </p-tabpanel>
                    <p-tabpanel [value]="1">
                        <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getPreparedOrders() }"></ng-container>
                    </p-tabpanel>
                </p-tabpanels>
            </p-tabs>

            <ng-template #orderTable let-ordersList>
                <p-table [value]="ordersList" [loading]="loading" dataKey="id" responsiveLayout="scroll" [expandedRowKeys]="expandedRows">
                    <ng-template pTemplate="header">
                        <tr>
                            <th style="width: 3rem"></th>
                            <th pSortableColumn="orderNumber">N° Commande <p-sortIcon field="orderNumber"></p-sortIcon></th>
                            <th>Date</th>
                            <th>Client</th>
                            <th>Instructions</th>
                            <th>Nombre d'articles</th>
                            <th>Actions</th>
                        </tr>
                    </ng-template>
                    <ng-template pTemplate="body" let-order let-expanded="expanded">
                        <tr>
                            <td>
                                <button type="button" pButton pRipple [pRowToggler]="order" class="p-button-text p-button-rounded p-button-plain" [icon]="expanded ? 'pi pi-chevron-down' : 'pi pi-chevron-right'"></button>
                            </td>
                            <td class="font-medium">{{ order.orderNumber }}</td>
                            <td>{{ order.createdDate | date:'short' }}</td>
                            <td>{{ order.firstName }} {{ order.lastName }}</td>
                            <td>
                                <span *ngIf="order.preparationRemark" class="text-sm italic text-orange-600 background-orange-100 p-2 rounded">
                                    <i class="pi pi-exclamation-circle mr-1"></i> "{{ order.preparationRemark }}"
                                </span>
                                <span *ngIf="!order.preparationRemark" class="text-gray-400">—</span>
                            </td>
                            <td>{{ order.items?.length || 0 }} article(s)</td>
                            <td>
                                <button *ngIf="order.status === 'InPreparation'"
                                        pButton pRipple label="Terminer la préparation" icon="pi pi-check" severity="success"
                                        (click)="completePrep(order)"></button>
                                
                                <p-tag *ngIf="order.status === 'Prepared'" severity="success" value="Préparée" icon="pi pi-check-circle"></p-tag>
                            </td>
                        </tr>
                    </ng-template>

                    <!-- Expanded Row content: Show products and locations -->
                    <ng-template pTemplate="rowexpansion" let-order>
                        <tr>
                            <td colspan="7">
                                <div class="p-3">
                                    <h4 class="text-lg font-medium mb-3">Détails de la Commande</h4>
                                    <p-table [value]="order.items" dataKey="productId">
                                        <ng-template pTemplate="header">
                                            <tr>
                                                <th>Produit</th>
                                                <th>Quantité</th>
                                                <th>Emplacement (Entrepôt)</th>
                                            </tr>
                                        </ng-template>
                                        <ng-template pTemplate="body" let-item>
                                            <tr>
                                                <td class="font-medium">{{ item.productName }}</td>
                                                <td><p-tag [value]="item.quantity.toString()" severity="info"></p-tag></td>
                                                <td>
                                                    <div class="flex align-items-center gap-2">
                                                        <i class="pi pi-map-marker text-blue-500"></i>
                                                        <span class="font-semibold">{{ item.warehouseAddress || 'Emplacement inconnu' }}</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        </ng-template>
                                        <ng-template pTemplate="emptymessage">
                                            <tr>
                                                <td colspan="3">Aucun article trouvé.</td>
                                            </tr>
                                        </ng-template>
                                    </p-table>
                                </div>
                            </td>
                        </tr>
                    </ng-template>
                    
                    <ng-template pTemplate="emptymessage">
                        <tr>
                            <td colspan="7" class="text-center py-6 text-gray-500">Aucune commande trouvée.</td>
                        </tr>
                    </ng-template>
                </p-table>
            </ng-template>
        </div>
    `
})
export class HubAgentOrders implements OnInit {
    orders: Order[] = [];
    loading: boolean = true;
    expandedRows: { [key: string]: boolean } = {};
    
    private orderService = inject(OrderService);
    private messageService = inject(MessageService);

    ngOnInit() {
        this.loadMyOrders();
    }

    loadMyOrders() {
        this.loading = true;
        this.orderService.getMyOrders().subscribe({
            next: (data) => {
                this.orders = data as Order[];
                this.loading = false;
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger vos commandes' });
                this.loading = false;
            }
        });
    }

    getOrdersToPrepare() {
        return this.orders.filter(o => o.status === 'InPreparation');
    }

    getPreparedOrders() {
        return this.orders.filter(o => o.status === 'Prepared');
    }

    completePrep(order: Order) {
        if (!order.id) return;
        this.orderService.completePreparation(order.id).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Terminé', detail: 'Commande marquée comme préparée', life: 3000 });
                this.loadMyOrders();
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Échec de la validation de la commande' });
            }
        });
    }
}
