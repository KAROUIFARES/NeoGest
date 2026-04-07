import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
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
    imports: [CommonModule, FormsModule, TableModule, ToastModule, ButtonModule, TagModule, TabsModule, DialogModule, TooltipModule],
    providers: [MessageService],
    template: `
        <div class="card">
            <h2 class="text-2xl font-semibold mb-4">Orders to Prepare</h2>
            <p-toast></p-toast>
            
            <p-tabs [value]="0">
                <p-tablist>
                    <p-tab [value]="0">Pending Preparation</p-tab>
                    <p-tab [value]="1">Prepared</p-tab>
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
                <p-table [value]="ordersList" [loading]="loading" dataKey="id" responsiveLayout="scroll">
                    <ng-template pTemplate="header">
                        <tr>
                            <th pSortableColumn="orderNumber">Order Number <p-sortIcon field="orderNumber"></p-sortIcon></th>
                            <th>Date</th>
                            <th>Client</th>
                            <th>Instructions</th>
                            <th>Number of items</th>
                            <th>Actions</th>
                        </tr>
                    </ng-template>
                    <ng-template pTemplate="body" let-order>
                        <tr>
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
                                <div class="flex gap-2">
                                    <button pButton pRipple icon="pi pi-eye" [rounded]="true" [text]="true" severity="info"
                                            (click)="viewOrderDetails(order)" pTooltip="View Details" tooltipPosition="bottom"></button>

                                    <button *ngIf="order.status === 'InPreparation'"
                                            pButton pRipple icon="pi pi-verified" [rounded]="true" [text]="true" severity="success"
                                            (click)="completePrep(order)" pTooltip="Complete Preparation" tooltipPosition="bottom"></button>
                                </div>
                                
                                <p-tag *ngIf="order.status === 'Prepared'" severity="success" value="Prepared" icon="pi pi-check-circle"></p-tag>
                            </td>
                        </tr>
                    </ng-template>

                    <ng-template pTemplate="emptymessage">
                        <tr>
                            <td colspan="6" class="text-center py-6 text-gray-500">No orders found.</td>
                        </tr>
                    </ng-template>
                </p-table>
            </ng-template>

            <!-- ORDER DETAILS DIALOG -->
            <p-dialog [(visible)]="orderDetailsDialog" [style]="{width: '700px'}" header="Order Details" [modal]="true" class="p-fluid">
                <ng-template pTemplate="content">
                    <div *ngIf="selectedOrderDetails">
                        <div class="mb-4 bg-blue-50 p-3 rounded">
                            <p class="m-0"><span class="font-bold">Client:</span> {{ selectedOrderDetails.firstName }} {{ selectedOrderDetails.lastName }}</p>
                        </div>
                        
                        <h4 class="text-lg font-medium mb-3">Products to Prepare</h4>
                        <p-table [value]="selectedOrderDetails.items">
                            <ng-template pTemplate="header">
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Location</th>
                                    <th>Locate</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-item>
                                <tr>
                                    <td class="font-medium">{{ item.productName }}</td>
                                    <td><p-tag [value]="item.quantity.toString()" severity="info"></p-tag></td>
                                    <td>
                                        <div class="flex align-items-center gap-2">
                                            <i class="pi pi-map-marker text-blue-500"></i>
                                            <span class="font-semibold">{{ item.warehouseAddress || 'Unknown Location' }}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <button pButton pRipple icon="pi pi-search" class="p-button-rounded p-button-info p-button-outlined" 
                                                (click)="triggerLED(item)" pTooltip="Locate in warehouse" tooltipPosition="bottom"></button>
                                    </td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>
                </ng-template>
                <ng-template pTemplate="footer">
                    <button pButton pRipple label="Close" icon="pi pi-times" class="p-button-text" (click)="orderDetailsDialog = false"></button>
                </ng-template>
            </p-dialog>
        </div>
    `
})
export class HubAgentOrders implements OnInit {
    orders: Order[] = [];
    loading: boolean = true;
    orderDetailsDialog: boolean = false;
    selectedOrderDetails: Order | null = null;
    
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
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load your orders' });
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

    viewOrderDetails(order: Order) {
        this.selectedOrderDetails = order;
        this.orderDetailsDialog = true;
    }

    completePrep(order: Order) {
        if (!order.id) return;
        this.orderService.completePreparation(order.id).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Done', detail: 'Order marked as prepared', life: 3000 });
                this.loadMyOrders();
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to complete order preparation' });
            }
        });
    }

    triggerLED(item: OrderItem) {
        const address = item.warehouseAddress || 'Unknown Location';
        console.log(`[LED] Signal sent to turn on LED at warehouse address: ${address}`);
        this.messageService.add({
            severity: 'info',
            summary: 'LED Activated',
            detail: `Product location (${address}) is highlighted.`,
            life: 3000
        });
    }
}
