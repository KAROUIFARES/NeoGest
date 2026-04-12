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
import { RealProductService } from '../service/real-product.service';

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
                                            <button pButton pRipple icon="pi pi-info-circle" [rounded]="true" [text]="true" severity="info"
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
        <p-dialog [(visible)]="orderDialog" [style]="{width: '900px'}" header="Nouvelle Commande Client" [modal]="true" [draggable]="false" [resizable]="false" styleClass="p-fluid rounded-xl shadow-2xl">
            <ng-template pTemplate="content">
                <div class="flex flex-col gap-8 mt-4 px-2">
                    
                    <!-- Section: Informations Client -->
                    <div class="section-group">
                        <div class="flex items-center gap-3 mb-4 border-b pb-2">
                            <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <i class="pi pi-user text-blue-600"></i>
                            </div>
                            <span class="font-bold text-gray-800 uppercase tracking-widest text-xs">Informations Client</span>
                        </div>
                        <div class="grid grid-cols-3 gap-4">
                            <div class="field">
                                <label class="font-bold text-xs text-gray-500 mb-1 block">PRÉNOM</label>
                                <input type="text" pInputText id="firstName" [(ngModel)]="newOrder.firstName" placeholder="Prénom" class="w-full" required autofocus />
                            </div>
                            <div class="field">
                                <label class="font-bold text-xs text-gray-500 mb-1 block">NOM</label>
                                <input type="text" pInputText id="lastName" [(ngModel)]="newOrder.lastName" placeholder="Nom" class="w-full" required />
                            </div>
                            <div class="field">
                                <label class="font-bold text-xs text-gray-500 mb-1 block">TÉLÉPHONE</label>
                                <input type="text" pInputText id="phone" [(ngModel)]="newOrder.phone" placeholder="Numéro" class="w-full" required />
                            </div>
                        </div>
                    </div>

                    <!-- Section: Sélection des Produits -->
                    <div class="section-group">
                        <div class="flex items-center gap-3 mb-4 border-b pb-2">
                            <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                                <i class="pi pi-shopping-bag text-indigo-600"></i>
                            </div>
                            <span class="font-bold text-gray-800 uppercase tracking-widest text-xs">Articles de la Commande</span>
                        </div>
                        
                        <!-- Mini-form for adding items -->
                        <div class="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 mb-4 flex gap-6 items-end shadow-sm">
                            <div class="flex-1 min-w-0">
                                <label class="font-semibold text-xs text-indigo-700 mb-1 block uppercase">Sélectionner un produit</label>
                                <p-select [options]="availableProducts" [(ngModel)]="selectedProduct" optionLabel="name" placeholder="Rechercher un produit..." appendTo="body" class="w-full shadow-sm"></p-select>
                            </div>
                            <div class="flex-none w-48">
                                <label class="font-semibold text-xs text-indigo-700 mb-1 block uppercase">Quantité</label>
                                <p-inputNumber [(ngModel)]="itemQuantity" [min]="1" [showButtons]="true" class="shadow-sm"></p-inputNumber>
                            </div>
                            <div class="flex-none">
                                <p-button label="Ajouter" icon="pi pi-plus" (onClick)="addItem()" [disabled]="!selectedProduct" [raised]="true" severity="help" class="px-2 h-[42px]"></p-button>
                            </div>
                        </div>
        
                        <!-- Items Table -->
                        <div class="rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                            <p-table [value]="currentItems" styleClass="p-datatable-sm">
                                <ng-template pTemplate="header">
                                    <tr class="bg-gray-50">
                                        <th class="text-xs text-gray-400 font-bold uppercase py-3 pl-4">Produit</th>
                                        <th class="text-xs text-gray-400 font-bold uppercase py-3">Prix Unitaire</th>
                                        <th class="text-xs text-gray-400 font-bold uppercase py-3">Quantité</th>
                                        <th class="text-xs text-gray-400 font-bold uppercase py-3">Total</th>
                                        <th style="width: 3rem" class="bg-gray-50"></th>
                                    </tr>
                                </ng-template>
                                <ng-template pTemplate="body" let-item let-rowIndex="rowIndex">
                                    <tr>
                                        <td class="pl-4 font-semibold text-gray-700">{{ item.productName }}</td>
                                        <td class="text-gray-500">{{ item.unitPrice | currency:'TND':'DT ' }}</td>
                                        <td>
                                            <p-tag [value]="item.quantity.toString()" severity="info" [rounded]="true"></p-tag>
                                        </td>
                                        <td class="font-bold text-gray-800">{{ (item.unitPrice * item.quantity) | currency:'TND':'DT ' }}</td>
                                        <td>
                                            <button pButton pRipple icon="pi pi-trash" class="p-button-rounded p-button-danger p-button-text" (click)="removeItem(rowIndex)"></button>
                                        </td>
                                    </tr>
                                </ng-template>
                                <ng-template pTemplate="emptymessage">
                                    <tr>
                                        <td colspan="5" class="text-center py-6 text-gray-400 italic">Aucun article dans cette commande.</td>
                                    </tr>
                                </ng-template>
                                <ng-template pTemplate="footer">
                                    <tr *ngIf="currentItems.length > 0" class="bg-indigo-50/30">
                                        <td colspan="3" class="text-right py-4 pr-3 font-bold text-indigo-900 border-t border-indigo-100">MONTANT TOTAL :</td>
                                        <td class="text-indigo-600 font-black text-xl py-4 border-t border-indigo-100">{{ calculateTotal() | currency:'TND':'DT ' }}</td>
                                        <td class="border-t border-indigo-100"></td>
                                    </tr>
                                </ng-template>
                            </p-table>
                        </div>
                    </div>
                </div>
            </ng-template>

            <ng-template pTemplate="footer">
                <div class="flex justify-end items-center gap-3 p-4 bg-gray-50 rounded-b-xl border-t">
                    <p-button label="Cancel" icon="pi pi-times" [text]="true" severity="secondary" (onClick)="hideDialog()" class="px-2"></p-button>
                    <p-button label="Submit Order" icon="pi pi-check" severity="success" 
                            [disabled]="currentItems.length === 0 || !newOrder.firstName || !newOrder.lastName || !newOrder.phone"
                            (onClick)="saveOrder()" [raised]="true" class="px-4"></p-button>
                </div>
            </ng-template>
        </p-dialog>

        <!-- ORDER DETAILS DIALOG - PREMIUM REDESIGN -->
        <p-dialog [(visible)]="orderDetailsDialog" [style]="{width: '800px'}" header="Order Details & Preparation" [modal]="true" 
                 [draggable]="false" [resizable]="false" styleClass="p-fluid rounded-2xl shadow-2xl overflow-hidden border-0">
            <ng-template pTemplate="header">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                        <i class="pi pi-shopping-bag text-white"></i>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-xl font-bold text-gray-900 tracking-tight">Order Details</span>
                        <span class="text-xs text-gray-500 font-medium uppercase tracking-wider">Manager Control View</span>
                    </div>
                </div>
            </ng-template>

            <ng-template pTemplate="content">
                <div *ngIf="selectedOrderDetails" class="px-1 py-4">
                    <!-- Client & Info Card (Same as Agent for Parity) -->
                    <div class="grid grid-cols-2 gap-4 mb-8">
                        <div class="bg-emerald-50/50 border border-emerald-100 p-5 rounded-2xl">
                            <span class="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block mb-2">Customer Information</span>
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
                        <div class="bg-indigo-50/50 border border-indigo-100 p-5 rounded-2xl">
                            <span class="text-[10px] font-bold text-indigo-700 uppercase tracking-widest block mb-2">Preparation Status</span>
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                    <i class="pi pi-info-circle text-indigo-600"></i>
                                </div>
                                <div class="flex flex-col">
                                    <span class="font-bold text-gray-800">Status: {{ selectedOrderDetails.status }}</span>
                                    <span class="text-xs text-gray-500">Order Ref: {{ selectedOrderDetails.orderNumber || 'Pending' }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Item List (Same as Agent for Parity) -->
                    <div class="border rounded-2xl overflow-hidden shadow-sm bg-white">
                        <div class="bg-gray-50/80 px-4 py-3 border-b flex justify-between items-center font-bold text-xs uppercase tracking-widest text-gray-500">
                            <span>Product Inventory & Warehouse Map</span>
                            <span class="text-indigo-600">{{ selectedOrderDetails.items.length }} Items Total</span>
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
                                        <p-tag [value]="item.quantity?.toString()" severity="info" [rounded]="true" styleClass="px-2 font-bold"></p-tag>
                                    </td>
                                    <td class="pl-8">
                                        <div class="flex items-center gap-2">
                                            <i class="pi pi-map-marker text-blue-500"></i>
                                            <span class="font-semibold text-gray-700">{{ getProductAddress(item.productId) }}</span>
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
                                            pTooltip="Locate in warehouse" tooltipPosition="bottom">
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
                    <p-button label="Close View" icon="pi pi-times" [text]="true" severity="secondary" (onClick)="orderDetailsDialog = false" class="px-2"></p-button>
                </div>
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
    locationTimers: { [key: string]: number } = {};
    private activeIntervals: { [key: string]: any } = {};
    
    // Details properties
    orderDetailsDialog: boolean = false;
    selectedOrderDetails: Order | null = null;

    private orderService = inject(OrderService);
    private productService = inject(RealProductService);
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
