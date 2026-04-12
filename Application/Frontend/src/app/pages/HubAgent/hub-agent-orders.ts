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
import { RealProductService } from '../service/real-product.service';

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
    phone?: string;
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
        <div class="card border-0 shadow-sm bg-gray-50/50">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h2 class="text-3xl font-extrabold text-gray-900 tracking-tight">Orders to Prepare</h2>
                    <p class="text-gray-500 mt-1">Manage and localize products for preparation</p>
                </div>
                <p-button label="Refresh List" icon="pi pi-refresh" [outlined]="true" severity="secondary" (onClick)="loadMyOrders()"></p-button>
            </div>

            <p-toast></p-toast>
            
            <p-tabs [value]="0" class="shadow-sm rounded-xl overflow-hidden border bg-white">
                <p-tablist>
                    <p-tab [value]="0">
                        <span class="flex items-center gap-2">
                            <i class="pi pi-clock"></i>
                            <span>Pending Preparation</span>
                            <p-tag *ngIf="getOrdersToPrepare().length" [value]="getOrdersToPrepare().length.toString()" severity="warn" [rounded]="true"></p-tag>
                        </span>
                    </p-tab>
                    <p-tab [value]="1">
                        <span class="flex items-center gap-2">
                            <i class="pi pi-check-circle"></i>
                            <span>Already Prepared</span>
                        </span>
                    </p-tab>
                </p-tablist>
                <p-tabpanels>
                    <p-tabpanel [value]="0" class="p-0">
                        <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getOrdersToPrepare() }"></ng-container>
                    </p-tabpanel>
                    <p-tabpanel [value]="1" class="p-0">
                        <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getPreparedOrders() }"></ng-container>
                    </p-tabpanel>
                </p-tabpanels>
            </p-tabs>

            <ng-template #orderTable let-ordersList>
                <p-table [value]="ordersList" [loading]="loading" dataKey="id" responsiveLayout="scroll" [rows]="10" [paginator]="true" styleClass="p-datatable-lg">
                    <ng-template pTemplate="header">
                        <tr class="bg-gray-50">
                            <th pSortableColumn="orderNumber" class="w-48">Order # <p-sortIcon field="orderNumber"></p-sortIcon></th>
                            <th pSortableColumn="createdDate">Assigned At <p-sortIcon field="createdDate"></p-sortIcon></th>
                            <th>Customer Name</th>
                            <th>Preparation Remark</th>
                            <th class="text-center">Items</th>
                            <th class="text-center">Actions</th>
                        </tr>
                    </ng-template>
                    <ng-template pTemplate="body" let-order>
                        <tr class="hover:bg-gray-50/80 transition-colors">
                            <td class="font-bold text-indigo-700 tracking-wider">{{ order.orderNumber }}</td>
                            <td class="text-gray-600">{{ order.createdDate | date:'MMM d, HH:mm' }}</td>
                            <td class="font-semibold text-gray-800">{{ order.firstName }} {{ order.lastName }}</td>
                            <td>
                                <div *ngIf="order.preparationRemark" class="inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-3 py-1 rounded-lg border border-amber-100 text-sm italic">
                                    <i class="pi pi-exclamation-triangle"></i>
                                    <span>{{ order.preparationRemark }}</span>
                                </div>
                                <span *ngIf="!order.preparationRemark" class="text-gray-300 italic">No specific instruction</span>
                            </td>
                            <td class="text-center">
                                <span class="bg-gray-100 text-gray-700 px-2 py-1 rounded-md text-xs font-bold border">{{ order.items?.length || 0 }} SKU(s)</span>
                            </td>
                            <td>
                                <div class="flex justify-center gap-2">
                                    <button pButton pRipple icon="pi pi-info-circle" [rounded]="true" [text]="true" severity="info"
                                            (click)="viewOrderDetails(order)" pTooltip="View Details & Locate" tooltipPosition="bottom"></button>

                                    <button *ngIf="order.status === 'InPreparation'"
                                            pButton pRipple icon="pi pi-verified" [rounded]="true" [text]="true" severity="success"
                                            (click)="completePrep(order)" pTooltip="Mark as Fully Prepared" tooltipPosition="bottom"></button>

                                    <p-tag *ngIf="order.status === 'Prepared'" severity="success" value="Prepared" icon="pi pi-check-circle" [rounded]="true"></p-tag>
                                </div>
                            </td>
                        </tr>
                    </ng-template>

                    <ng-template pTemplate="emptymessage">
                        <tr>
                            <td colspan="6" class="text-center py-12">
                                <i class="pi pi-inbox text-4xl text-gray-300 block mb-3"></i>
                                <span class="text-gray-500 font-medium">No orders in this category.</span>
                            </td>
                        </tr>
                    </ng-template>
                </p-table>
            </ng-template>

            <!-- ORDER DETAILS DIALOG - PREMIUM REDESIGN -->
            <p-dialog [(visible)]="orderDetailsDialog" [style]="{width: '800px'}" header="Prepare Order Items" [modal]="true" 
                     [draggable]="false" [resizable]="false" styleClass="p-fluid rounded-2xl shadow-2xl overflow-hidden border-0">
                <ng-template pTemplate="header">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                            <i class="pi pi-shopping-cart text-white"></i>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-xl font-bold text-gray-900 tracking-tight">Order {{selectedOrderDetails?.orderNumber}}</span>
                            <span class="text-xs text-gray-500 font-medium uppercase tracking-wider">Preparation Sheet</span>
                        </div>
                    </div>
                </ng-template>

                <ng-template pTemplate="content">
                    <div *ngIf="selectedOrderDetails" class="px-1 py-4">
                        <!-- Client & Instruction Info Card -->
                        <div class="grid grid-cols-2 gap-4 mb-8">
                            <div class="bg-emerald-50/50 border border-emerald-100 p-5 rounded-2xl">
                                <span class="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block mb-2">Assignee Details</span>
                                <div class="flex items-center gap-3">
                                    <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                        <i class="pi pi-user text-emerald-600"></i>
                                    </div>
                                    <div class="flex flex-col">
                                        <span class="font-bold text-gray-800">{{ selectedOrderDetails.firstName }} {{ selectedOrderDetails.lastName }}</span>
                                        <span class="text-xs text-gray-500">{{ selectedOrderDetails.phone || 'No phone provided' }}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="bg-amber-50/50 border border-amber-100 p-5 rounded-2xl">
                                <span class="text-[10px] font-bold text-amber-700 uppercase tracking-widest block mb-2">Manager Instructions</span>
                                <div class="flex gap-3">
                                    <div class="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                                        <i class="pi pi-comment text-amber-600 text-sm"></i>
                                    </div>
                                    <p class="text-sm text-gray-700 italic m-0 pt-1 leading-relaxed">
                                        {{ selectedOrderDetails.preparationRemark || 'No specific remarks for this order.' }}
                                    </p>
                                </div>
                            </div>
                        </div>
                        
                        <!-- List of items to find -->
                        <div class="border rounded-2xl overflow-hidden shadow-sm bg-white">
                            <div class="bg-gray-50/80 px-4 py-3 border-b flex justify-between items-center font-bold text-xs uppercase tracking-widest text-gray-500">
                                <span>Article List & Warehouse Locations</span>
                                <span class="text-indigo-600">{{ selectedOrderDetails.items.length }} Total</span>
                            </div>
                            <p-table [value]="selectedOrderDetails.items" styleClass="p-datatable-sm">
                                <ng-template pTemplate="header">
                                    <tr>
                                        <th class="w-48">Description</th>
                                        <th class="text-center">Quantity</th>
                                        <th class="pl-8">Physical Location</th>
                                        <th class="text-center w-32">SLP Locator</th>
                                    </tr>
                                </ng-template>
                                <ng-template pTemplate="body" let-item>
                                    <tr class="hover:bg-indigo-50/30 transition-colors border-b last:border-0">
                                        <td class="font-bold text-gray-800">{{ item.productName }}</td>
                                        <td class="text-center">
                                            <p-tag [value]="item.quantity.toString()" severity="info" [rounded]="true" styleClass="px-2 font-bold"></p-tag>
                                        </td>
                                        <td class="pl-8">
                                            <div class="flex items-center gap-2">
                                                <i class="pi pi-map-marker text-blue-500"></i>
                                                <span class="font-semibold text-gray-700">{{ item.warehouseAddress || 'Unknown' }}</span>
                                            </div>
                                        </td>
                                        <td class="text-center">
                                            <p-button 
                                                [label]="locationTimers[item.productId] > 0 ? locationTimers[item.productId] + 's' : ''"
                                                [icon]="locationTimers[item.productId] > 0 ? '' : 'pi pi-eye'" 
                                                [rounded]="true" [outlined]="true" [text]="true" 
                                                [severity]="locationTimers[item.productId] > 0 ? 'warn' : 'info'" 
                                                [disabled]="locationTimers[item.productId] > 0"
                                                (onClick)="triggerLED(item.productId)" 
                                                pTooltip="Light up LED in warehouse" tooltipPosition="bottom">
                                            </p-button>
                                        </td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    </div>
                </ng-template>
                <ng-template pTemplate="footer">
                    <div class="flex justify-end items-center gap-3 p-4 bg-gray-50 rounded-b-xl border-t">
                        <p-button label="Close Sheet" icon="pi pi-times" [text]="true" severity="secondary" (onClick)="orderDetailsDialog = false" class="px-2"></p-button>
                        <p-button *ngIf="selectedOrderDetails?.status === 'InPreparation'"
                                 label="Finish Preparation" icon="pi pi-check" severity="success" 
                                 [raised]="true" (onClick)="completePrep(selectedOrderDetails!)" class="px-4"></p-button>
                    </div>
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

    locationTimers: { [key: string]: number } = {};
    private activeIntervals: { [key: string]: any } = {};
    
    private orderService = inject(OrderService);
    private productService = inject(RealProductService);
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
                this.orderDetailsDialog = false;
                this.loadMyOrders();
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to complete order preparation' });
            }
        });
    }

    triggerLED(productId: string) {
        this.productService.locateProduct(productId).subscribe({
            next: () => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'LED Activated',
                    detail: `Hardware signal sent for product location.`,
                    life: 2000
                });

                // Start countdown (10s)
                this.locationTimers[productId] = 10;
                
                if (this.activeIntervals[productId]) {
                    clearInterval(this.activeIntervals[productId]);
                }

                this.activeIntervals[productId] = setInterval(() => {
                    if (this.locationTimers[productId] > 0) {
                        this.locationTimers[productId]--;
                    }
                    
                    if (this.locationTimers[productId] <= 0) {
                        clearInterval(this.activeIntervals[productId]);
                        delete this.locationTimers[productId];
                        delete this.activeIntervals[productId];
                    }
                }, 1000);
            },
            error: () => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: `Could not reach the location service.`,
                    life: 3000
                });
            }
        });
    }
}
