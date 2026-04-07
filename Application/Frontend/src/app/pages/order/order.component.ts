import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { TabsModule } from 'primeng/tabs';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { OrderService, Order, CachedProduct, OrderItem } from '../service/order.service';

@Component({
    selector: 'app-orders',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        DialogModule,
        InputTextModule,
        InputNumberModule,
        SelectModule,
        TagModule,
        TooltipModule,
        TabsModule,
        ToastModule
    ],
    providers: [MessageService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card">
                    <div class="flex justify-between items-center mb-6">
                        <h5 class="m-0 text-2xl font-bold">Manage Orders</h5>
                        <p-button label="New Order" icon="pi pi-plus" (onClick)="openNew()"></p-button>
                    </div>

                    <p-tabs [value]="0">
                        <p-tablist>
                            <p-tab [value]="0">New</p-tab>
                            <p-tab [value]="1">Confirmed</p-tab>
                            <p-tab [value]="2">In Preparation</p-tab>
                            <p-tab [value]="3">Prepared</p-tab>
                            <p-tab [value]="4">Cancelled</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel [value]="0">
                                <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getNewOrders() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="1">
                                <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getConfirmedOrders() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="2">
                                <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getInPreparationOrders() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="3">
                                <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getPreparedOrders() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="4">
                                <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getCancelledOrders() }"></ng-container>
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>

                    <ng-template #orderTable let-data>
                        <p-table [value]="data" [rows]="10" [paginator]="true" responsiveLayout="scroll">
                            <ng-template pTemplate="header">
                                <tr>
                                    <th>Order Number</th>
                                    <th>Date</th>
                                    <th>Client</th>
                                    <th>Total</th>
                                    <th>Assigned To</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-order>
                                <tr>
                                    <td class="font-bold">{{ order.orderNumber }}</td>
                                    <td>{{ order.createdDate | date:'medium' }}</td>
                                    <td>{{ order.firstName }} {{ order.lastName }} ({{ order.phone }})</td>
                                    <td class="text-blue-600 font-bold">{{ order.totalPrice | currency:'TND':'DT ' }}</td>
                                    <td>
                                        <div *ngIf="order.assignedAgentName" class="flex flex-col gap-1">
                                            <span class="text-sm font-semibold">{{ order.assignedAgentName }}</span>
                                            <small *ngIf="order.preparationRemark" class="text-xs text-gray-500 italic">"{{ order.preparationRemark }}"</small>
                                        </div>
                                        <span *ngIf="!order.assignedAgentName" class="text-gray-400">—</span>
                                    </td>
                                    <td>
                                        <p-tag [value]="order.status" [severity]="getStatusSeverity(order.status)"></p-tag>
                                    </td>
                                    <td>
                                        <div class="flex gap-2">
                                            <button pButton pRipple icon="pi pi-eye" [rounded]="true" [text]="true" severity="info"
                                                    (click)="viewOrderDetails(order)" pTooltip="View Details & Locate" tooltipPosition="bottom"></button>

                                            <button *ngIf="order.status === 'Created' || order.status === 'Modified'"
                                                    pButton pRipple icon="pi pi-check" [rounded]="true" [text]="true" severity="success"
                                                    (click)="confirmOrder(order)" pTooltip="Confirm Order" tooltipPosition="bottom"></button>
                                            
                                            <button *ngIf="order.status === 'Confirmed'"
                                                    pButton pRipple icon="pi pi-user-plus" [rounded]="true" [text]="true" severity="help"
                                                    (click)="openAssign(order)" pTooltip="Assign Agent" tooltipPosition="bottom"></button>

                                            <button *ngIf="order.status === 'InPreparation'"
                                                    pButton pRipple icon="pi pi-verified" [rounded]="true" [text]="true" severity="success"
                                                    (click)="completePrep(order)" pTooltip="Mark as Prepared" tooltipPosition="bottom"></button>

                                            <button *ngIf="order.status !== 'Cancelled' && order.status !== 'Prepared'"
                                                    pButton pRipple icon="pi pi-times" [rounded]="true" [text]="true" severity="danger"
                                                    (click)="cancelOrder(order)" pTooltip="Cancel Order" tooltipPosition="bottom"></button>
                                        </div>
                                    </td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </ng-template>
                </div>
            </div>
        </div>

        <!-- ASSIGN AGENT DIALOG -->
        <p-dialog [(visible)]="assignDialog" [style]="{width: '450px'}" header="Assign Order for Preparation" [modal]="true" class="p-fluid">
            <ng-template pTemplate="content">
                <div class="field mb-4">
                    <label for="agent">Select Hub Agent</label>
                    <p-select [options]="hubAgents" [(ngModel)]="selectedAgent" optionLabel="firstName" placeholder="Select an agent" appendTo="body" [style]="{width: '100%'}">
                         <ng-template let-agent pTemplate="item">
                            <div class="flex align-items-center gap-2">
                                <span>{{agent.firstName}} {{agent.lastName}}</span>
                                <p-tag [severity]="agent.isClockedIn ? 'success' : 'secondary'" [rounded]="true" styleClass="text-[10px]"></p-tag>
                            </div>
                        </ng-template>
                    </p-select>
                </div>
                <div class="field">
                    <label for="remark">Instructions / Remark</label>
                    <textarea id="remark" pInputTextarea [(ngModel)]="assignmentRemark" rows="3" placeholder="Add some instructions for the agent..."></textarea>
                </div>
            </ng-template>
            <ng-template pTemplate="footer">
                <button pButton pRipple label="Cancel" icon="pi pi-times" [text]="true" (click)="assignDialog = false"></button>
                <button pButton pRipple label="Assign Order" icon="pi pi-check" [disabled]="!selectedAgent" (click)="confirmAssign()"></button>
            </ng-template>
        </p-dialog>

        <!-- NEW ORDER DIALOG -->
        <p-dialog [(visible)]="orderDialog" [style]="{width: '650px'}" header="Create New Order" [modal]="true" class="p-fluid">
            <ng-template pTemplate="content">
                <div class="grid grid-cols-2 gap-4">
                    <div class="field col-span-1">
                        <label for="firstName">First Name</label>
                        <input type="text" pInputText id="firstName" [(ngModel)]="newOrder.firstName" required autofocus />
                    </div>
                    <div class="field col-span-1">
                        <label for="lastName">Last Name</label>
                        <input type="text" pInputText id="lastName" [(ngModel)]="newOrder.lastName" required />
                    </div>
                </div>
                <div class="field mb-6">
                    <label for="phone">Phone Number</label>
                    <input type="text" pInputText id="phone" [(ngModel)]="newOrder.phone" required />
                </div>

                <div class="border-t pt-4">
                    <h6 class="text-lg font-semibold mb-3">Order Items</h6>
                    
                    <div class="flex gap-4 items-end mb-4 bg-surface-50 p-3 rounded shadow-sm">
                        <div class="flex-1">
                            <label class="block mb-1">Select Product</label>
                            <p-select [options]="availableProducts" [(ngModel)]="selectedProduct" optionLabel="name" placeholder="Choose a product" appendTo="body" [style]="{width: '100%'}"></p-select>
                        </div>
                        <div class="w-32">
                            <label class="block mb-1">Quantity</label>
                            <p-inputNumber [(ngModel)]="itemQuantity" [min]="1" [showButtons]="true"></p-inputNumber>
                        </div>
                        <p-button icon="pi pi-plus" (onClick)="addItem()" [disabled]="!selectedProduct"></p-button>
                    </div>

                    <p-table [value]="currentItems" class="mb-4">
                        <ng-template pTemplate="header">
                            <tr>
                                <th>Product</th>
                                <th>Price</th>
                                <th>Qty</th>
                                <th>Total</th>
                                <th style="width: 3rem"></th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-item let-rowIndex="rowIndex">
                            <tr>
                                <td>{{ item.productName }}</td>
                                <td>{{ item.unitPrice | currency:'TND':'DT ' }}</td>
                                <td>{{ item.quantity }}</td>
                                <td>{{ (item.unitPrice * item.quantity) | currency:'TND':'DT ' }}</td>
                                <td>
                                    <button pButton pRipple icon="pi pi-trash" class="p-button-rounded p-button-danger p-button-text" (click)="removeItem(rowIndex)"></button>
                                </td>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="footer">
                             <tr *ngIf="currentItems.length > 0">
                                <td colspan="3" class="text-right font-bold">Grand Total:</td>
                                <td class="text-blue-600 font-bold text-lg">{{ calculateTotal() | currency:'TND':'DT ' }}</td>
                                <td></td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </ng-template>

            <ng-template pTemplate="footer">
                <button pButton pRipple label="Cancel" icon="pi pi-times" class="p-button-text" (click)="hideDialog()"></button>
                <button pButton pRipple label="Submit Order" icon="pi pi-check" class="p-button-primary" 
                        [disabled]="currentItems.length === 0 || !newOrder.firstName || !newOrder.lastName || !newOrder.phone"
                        (click)="saveOrder()"></button>
            </ng-template>
        </p-dialog>

        <!-- ORDER DETAILS DIALOG -->
        <p-dialog [(visible)]="orderDetailsDialog" [style]="{width: '700px'}" header="Order Details" [modal]="true" class="p-fluid">
            <ng-template pTemplate="content">
                <div *ngIf="selectedOrderDetails">
                    <div class="mb-4 bg-blue-50 p-3 rounded">
                        <p class="m-0"><span class="font-bold">Client:</span> {{ selectedOrderDetails.firstName }} {{ selectedOrderDetails.lastName }}</p>
                        <p class="m-0"><span class="font-bold">Phone:</span> {{ selectedOrderDetails.phone }}</p>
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
                                <td><p-tag [value]="item.quantity?.toString()" severity="info"></p-tag></td>
                                <td>
                                    <div class="flex align-items-center gap-2">
                                        <i class="pi pi-map-marker text-blue-500"></i>
                                        <span class="font-semibold">{{ getProductAddress(item.productId) }}</span>
                                    </div>
                                </td>
                                <td>
                                    <button pButton pRipple icon="pi pi-search" class="p-button-rounded p-button-info p-button-outlined" 
                                            (click)="triggerLED(item.productId)" pTooltip="Locate in warehouse" tooltipPosition="bottom"></button>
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
    `,
    styles: [`
        .field { margin-bottom: 1rem; }
    `]
})
export class OrderComponent implements OnInit {
    orders: Order[] = [];
    availableProducts: CachedProduct[] = [];
    orderDialog: boolean = false;
    assignDialog: boolean = false;
    newOrder: any = {};
    selectedProduct: CachedProduct | null = null;
    itemQuantity: number = 1;
    currentItems: OrderItem[] = [];

    // Assignment properties
    hubAgents: any[] = [];
    selectedAgent: any = null;
    assignmentRemark: string = '';
    selectedOrder: Order | null = null;
    
    // Details properties
    orderDetailsDialog: boolean = false;
    selectedOrderDetails: Order | null = null;

    private orderService = inject(OrderService);
    private messageService = inject(MessageService);

    ngOnInit() {
        this.loadOrders();
        this.loadProducts();
        this.loadHubAgents();
    }

    loadOrders() {
        this.orderService.getOrders().subscribe(data => this.orders = data);
    }

    loadProducts() {
        this.orderService.getProducts().subscribe(data => this.availableProducts = data);
    }

    loadHubAgents() {
        this.orderService.getHubAgents().subscribe(data => this.hubAgents = (data as any).data ?? data);
    }

    getNewOrders() {
        return this.orders.filter(o => o.status === 'Created' || o.status === 'Modified');
    }

    getConfirmedOrders() {
        return this.orders.filter(o => o.status === 'Confirmed');
    }

    getInPreparationOrders() {
        return this.orders.filter(o => o.status === 'InPreparation');
    }

    getPreparedOrders() {
        return this.orders.filter(o => o.status === 'Prepared');
    }

    getCancelledOrders() {
        return this.orders.filter(o => o.status === 'Cancelled');
    }

    openNew() {
        this.newOrder = { firstName: '', lastName: '', phone: '' };
        this.currentItems = [];
        this.orderDialog = true;
    }

    hideDialog() {
        this.orderDialog = false;
    }

    addItem() {
        if (!this.selectedProduct) return;

        // Check if product already in items
        const existing = this.currentItems.find(i => i.productId === this.selectedProduct!.id);
        if (existing) {
            existing.quantity += this.itemQuantity;
        } else {
            this.currentItems.push({
                productId: this.selectedProduct.id,
                productName: this.selectedProduct.name,
                unitPrice: this.selectedProduct.price,
                quantity: this.itemQuantity
            });
        }

        this.selectedProduct = null;
        this.itemQuantity = 1;
    }

    removeItem(index: number) {
        this.currentItems.splice(index, 1);
    }

    calculateTotal(): number {
        return this.currentItems.reduce((acc, item) => acc + (item.unitPrice! * item.quantity), 0);
    }

    saveOrder() {
        const orderData: Order = {
            firstName: this.newOrder.firstName,
            lastName: this.newOrder.lastName,
            phone: this.newOrder.phone,
            items: this.currentItems.map(i => ({ productId: i.productId, quantity: i.quantity }))
        };

        this.orderService.createOrder(orderData).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Order Created', life: 3000 });
                this.loadOrders();
                this.orderDialog = false;
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error || 'Failed to create order' });
            }
        });
    }

    cancelOrder(order: Order) {
        if (!order.id) return;
        this.orderService.cancelOrder(order.id!).subscribe({
            next: () => {
                this.messageService.add({ severity: 'info', summary: 'Cancelled', detail: 'Order Cancelled', life: 3000 });
                this.loadOrders();
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to cancel order' });
            }
        });
    }

    confirmOrder(order: Order) {
        if (!order.id) return;
        this.orderService.confirmOrder(order.id!).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Confirmed', detail: 'Order Confirmed', life: 3000 });
                this.loadOrders();
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to confirm order' });
            }
        });
    }

    openAssign(order: Order) {
        this.selectedOrder = order;
        this.selectedAgent = null;
        this.assignmentRemark = '';
        this.assignDialog = true;
    }

    confirmAssign() {
        if (!this.selectedOrder?.id || !this.selectedAgent) return;

        this.orderService.assignOrder(
            this.selectedOrder.id,
            this.selectedAgent.id,
            `${this.selectedAgent.firstName} ${this.selectedAgent.lastName}`,
            this.assignmentRemark
        ).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Assigned', detail: 'Agent assigned to order', life: 3000 });
                this.loadOrders();
                this.assignDialog = false;
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to assign agent' });
            }
        });
    }

    completePrep(order: Order) {
        if (!order.id) return;
        this.orderService.completePreparation(order.id!).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Completed', detail: 'Order Marked as Prepared', life: 3000 });
                this.loadOrders();
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to complete preparation' });
            }
        });
    }

    getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'contrast' | undefined {
        switch (status) {
            case 'Created': return 'success';
            case 'Modified': return 'warn';
            case 'Confirmed': return 'info';
            case 'InPreparation': return 'contrast';
            case 'Prepared': return 'success';
            case 'Cancelled': return 'danger';
            default: return 'info';
        }
    }

    viewOrderDetails(order: Order) {
        this.selectedOrderDetails = order;
        this.orderDetailsDialog = true;
    }

    getProductAddress(productId: string): string {
        const prod = this.availableProducts.find(p => p.id === productId);
        return prod?.warehouseAddress || 'Unknown Location';
    }

    triggerLED(productId: string) {
        const address = this.getProductAddress(productId);
        console.log(`[LED] Signal sent to turn on LED at warehouse address: ${address}`);
        this.messageService.add({
            severity: 'info',
            summary: 'LED Activated',
            detail: `Product location (${address}) is highlighted.`,
            life: 3000
        });
    }
}
