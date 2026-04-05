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
                            <p-tab [value]="0">En cours</p-tab>
                            <p-tab [value]="1">Confirmer</p-tab>
                            <p-tab [value]="2">Annuler</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel [value]="0">
                                <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getInProgressOrders() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="1">
                                <ng-container *ngTemplateOutlet="orderTable; context: { $implicit: getConfirmedOrders() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="2">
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
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-order>
                                <tr>
                                    <td class="font-bold">{{ order.orderNumber }}</td>
                                    <td>{{ order.createdDate | date:'medium' }}</td>
                                    <td>{{ order.firstName }} {{ order.lastName }} ({{ order.phone }})</td>
                                    <td class="text-blue-600 font-bold">{{ order.totalPrice | currency:'EUR' }}</td>
                                    <td>
                                        <p-tag [value]="order.status" [severity]="getStatusSeverity(order.status)"></p-tag>
                                    </td>
                                    <td>
                                        <div class="flex gap-2">
                                            <button *ngIf="order.status !== 'Cancelled' && order.status !== 'Confirmed'"
                                                    pButton pRipple icon="pi pi-check" class="p-button-rounded p-button-success p-button-text" 
                                                    (click)="confirmOrder(order)" pTooltip="Confirm Order" tooltipPosition="bottom"></button>
                                            
                                            <button *ngIf="order.status !== 'Cancelled'"
                                                    pButton pRipple icon="pi pi-times" class="p-button-rounded p-button-danger p-button-text" 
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
                                <td>{{ item.unitPrice | currency:'EUR' }}</td>
                                <td>{{ item.quantity }}</td>
                                <td>{{ (item.unitPrice * item.quantity) | currency:'EUR' }}</td>
                                <td>
                                    <button pButton pRipple icon="pi pi-trash" class="p-button-rounded p-button-danger p-button-text" (click)="removeItem(rowIndex)"></button>
                                </td>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="footer">
                             <tr *ngIf="currentItems.length > 0">
                                <td colspan="3" class="text-right font-bold">Grand Total:</td>
                                <td class="text-blue-600 font-bold text-lg">{{ calculateTotal() | currency:'EUR' }}</td>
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
    `,
    styles: [`
        .field { margin-bottom: 1rem; }
    `]
})
export class OrderComponent implements OnInit {
    orders: Order[] = [];
    availableProducts: CachedProduct[] = [];
    orderDialog: boolean = false;
    newOrder: any = {};
    selectedProduct: CachedProduct | null = null;
    itemQuantity: number = 1;
    currentItems: OrderItem[] = [];

    private orderService = inject(OrderService);
    private messageService = inject(MessageService);

    ngOnInit() {
        this.loadOrders();
        this.loadProducts();
    }

    loadOrders() {
        this.orderService.getOrders().subscribe(data => this.orders = data);
    }

    loadProducts() {
        this.orderService.getProducts().subscribe(data => this.availableProducts = data);
    }

    getInProgressOrders() {
        return this.orders.filter(o => o.status === 'Created' || o.status === 'Modified');
    }

    getConfirmedOrders() {
        return this.orders.filter(o => o.status === 'Confirmed');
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

    getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'contrast' | undefined {
        switch (status) {
            case 'Created': return 'success';
            case 'Modified': return 'warn';
            case 'Confirmed': return 'info';
            case 'Cancelled': return 'danger';
            default: return 'info';
        }
    }
}
