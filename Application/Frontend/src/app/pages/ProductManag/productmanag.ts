import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { MessageService, ConfirmationService } from 'primeng/api';
import { RealProductService, Product, ProductRequest } from '../service/real-product.service';

@Component({
    selector: 'app-productmanag',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        TableModule,
        ButtonModule,
        InputTextModule,
        TextareaModule,
        InputNumberModule,
        DatePickerModule,
        DialogModule,
        ToastModule,
        ConfirmDialogModule,
        TooltipModule,
        TabsModule,
        TagModule
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <div class="grid grid-cols-12 gap-8">
            <div class="col-span-12">
                <div class="card">
                    <p-toast></p-toast>
                    <div class="flex justify-between items-center mb-6">
                        <h5 class="m-0 text-2xl font-bold">Manage Products</h5>
                        <p-button label="New Product" icon="pi pi-plus" (onClick)="openNew()"></p-button>
                    </div>

                    <p-tabs [value]="0">
                        <p-tablist>
                            <p-tab [value]="0">All Products</p-tab>
                            <p-tab [value]="1">In Stock</p-tab>
                            <p-tab [value]="2">Low Stock</p-tab>
                            <p-tab [value]="3">Out of Stock</p-tab>
                        </p-tablist>
                        <p-tabpanels>
                            <p-tabpanel [value]="0">
                                <ng-container *ngTemplateOutlet="productTable; context: { $implicit: products }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="1">
                                <ng-container *ngTemplateOutlet="productTable; context: { $implicit: getInStockProducts() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="2">
                                <ng-container *ngTemplateOutlet="productTable; context: { $implicit: getSoonOutOfStockProducts() }"></ng-container>
                            </p-tabpanel>
                            <p-tabpanel [value]="3">
                                <ng-container *ngTemplateOutlet="productTable; context: { $implicit: getOutOfStockProducts() }"></ng-container>
                            </p-tabpanel>
                        </p-tabpanels>
                    </p-tabs>

                    <ng-template #productTable let-data>
                        <p-table #dt [value]="data" [rows]="10" [paginator]="true" [globalFilterFields]="['name', 'description', 'warehouseAddress']" [tableStyle]="{ 'min-width': '75rem' }" [rowHover]="true" dataKey="id">
                            <ng-template pTemplate="header">
                                <tr>
                                    <th pSortableColumn="name">Name <p-sortIcon field="name"></p-sortIcon></th>
                                    <th>Description</th>
                                    <th pSortableColumn="price">Price <p-sortIcon field="price"></p-sortIcon></th>
                                    <th pSortableColumn="quantity">Qty <p-sortIcon field="quantity"></p-sortIcon></th>
                                    <th>Entry Date</th>
                                    <th>Expiry Date</th>
                                    <th>Warehouse Address</th>
                                    <th>Actions</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-product>
                                <tr>
                                    <td>{{ product.name }}</td>
                                    <td>{{ product.description }}</td>
                                    <td>{{ product.price | currency:'TND':'DT ' }}</td>
                                    <td>
                                        <p-tag [value]="product.quantity.toString()" [severity]="product.quantity > 0 ? 'success' : 'danger'"></p-tag>
                                    </td>
                                    <td>{{ product.entryDate | date : 'dd/MM/yyyy' }}</td>
                                    <td>{{ product.expiryDate | date : 'dd/MM/yyyy' }}</td>
                                    <td>{{ product.warehouseAddress }}</td>
                                    <td>
                                        <div class="flex gap-2 align-items-center">
                                            <p-button icon="pi pi-eye" [rounded]="true" [outlined]="true" [rounded]="true" [text]="true" severity="info" (onClick)="triggerLED(product)" pTooltip="Locate in warehouse" tooltipPosition="bottom"></p-button>
                                            <p-button icon="pi pi-pencil" [rounded]="true" [outlined]="true" [rounded]="true" [text]="true" severity="success" (onClick)="editProduct(product)" pTooltip="edit product" tooltipPosition="bottom"></p-button>
                                        </div>
                                    </td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </ng-template>
                </div>
            </div>
        </div>

            <p-dialog [(visible)]="productDialog" [style]="{ width: '600px' }" header="Product Details" [modal]="true" styleClass="p-fluid">
                <ng-template pTemplate="content">
                    <div class="flex flex-col gap-3">
                        <div class="flex flex-col gap-2">
                            <label for="name" class="font-bold">Product Name <span class="text-red-500">*</span></label>
                            <input type="text" pInputText id="name" [(ngModel)]="product.name" placeholder="e.g. RFID Sensor" required autofocus />
                            <small class="p-error block" *ngIf="submitted && !product.name">Name is required.</small>
                        </div>
                        <div class="flex flex-col gap-2">
                            <label for="description" class="font-bold">Description</label>
                            <textarea id="description" pInputTextarea [(ngModel)]="product.description" placeholder="Short product description..." rows="3"></textarea>
                        </div>

                        <div class="flex gap-3">
                            <div class="flex flex-col gap-2 w-full">
                                <label for="price" class="font-bold">Unit Price</label>
                                <p-inputNumber id="price" [(ngModel)]="product.price" mode="currency" currency="TND" locale="en-US" placeholder="0.00"></p-inputNumber>
                            </div>
                            <div class="flex flex-col gap-2 w-full">
                                <label for="quantity" class="font-bold">Stock Quantity <span class="text-red-500">*</span></label>
                                <p-inputNumber id="quantity" [(ngModel)]="product.quantity" placeholder="0" [showButtons]="true"></p-inputNumber>
                            </div>
                            <div class="flex flex-col gap-2 w-full">
                                <label for="reorderQuantity" class="font-bold">Reorder Threshold <span class="text-red-500">*</span></label>
                                <p-inputNumber id="reorderQuantity" [(ngModel)]="product.reorderQuantity" placeholder="0" [showButtons]="true" pTooltip="Quantité minimale avant alerte"></p-inputNumber>
                            </div>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="warehouseAddress" class="font-bold">Warehouse Address <span class="text-red-500">*</span></label>
                            <span class="p-input-icon-left w-full">
                                <i class="pi pi-map-marker"></i>
                                <input type="text" pInputText id="warehouseAddress" [(ngModel)]="product.warehouseAddress" placeholder="e.g. Row A, Shelf 3" class="w-full" required />
                            </span>
                            <small class="p-error block" *ngIf="submitted && !product.warehouseAddress">Address is required.</small>
                        </div>

                        <div class="flex gap-3 mt-2">
                            <div class="flex flex-col gap-2 w-full">
                                <label for="manufacturingDate" class="font-bold text-sm">Manufacturing</label>
                                <p-datepicker id="manufacturingDate" [(ngModel)]="manufacturingDate" [showIcon]="true" appendTo="body" dateFormat="dd/mm/yy" class="w-full"></p-datepicker>
                            </div>
                            <div class="flex flex-col gap-2 w-full">
                                <label for="entryDate" class="font-bold text-sm">Entry Date</label>
                                <p-datepicker id="entryDate" [(ngModel)]="entryDate" [showIcon]="true" appendTo="body" dateFormat="dd/mm/yy" class="w-full"></p-datepicker>
                            </div>
                            <div class="flex flex-col gap-2 w-full">
                                <label for="expiryDate" class="font-bold text-sm">Expiry Date</label>
                                <p-datepicker id="expiryDate" [(ngModel)]="expiryDate" [showIcon]="true" appendTo="body" dateFormat="dd/mm/yy" class="w-full"></p-datepicker>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template pTemplate="footer">
                    <p-button label="Cancel" icon="pi pi-times" [text]="true" severity="secondary" (onClick)="hideDialog()"></p-button>
                    <p-button label="Save" icon="pi pi-check" [text]="true" severity="success" (onClick)="saveProduct()"></p-button>
                </ng-template>
            </p-dialog>

            <p-confirmDialog [style]="{ width: '450px' }"></p-confirmDialog>
    `
})
export class ProductManag implements OnInit {
    products: Product[] = [];
    productDialog: boolean = false;
    product: any = {};
    submitted: boolean = false;

    // Dates helpers for calendar
    manufacturingDate: Date | null = null;
    entryDate: Date | null = null;
    expiryDate: Date | null = null;

    constructor(private productService: RealProductService, private messageService: MessageService, private confirmationService: ConfirmationService) { }

    /**
     * Component initialization hook. Loads products on startup.
     */
    ngOnInit() {
        this.loadProducts();
    }

    /**
     * Fetches all products from the backend via RealProductService.
     */
    loadProducts() {
        this.productService.getProducts().subscribe({
            next: (data) => {
                this.products = data;
            },
            error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load products.', life: 3000 })
        });
    }

    /**
     * Applies the selected stock filter to the product list.
     */
    getInStockProducts() {
        return this.products.filter(p => p.quantity > p.reorderQuantity);
    }

    getSoonOutOfStockProducts() {
        return this.products.filter(p => p.quantity <= p.reorderQuantity && p.quantity > 0);
    }

    getOutOfStockProducts() {
        return this.products.filter(p => p.quantity <= 0);
    }

    /**
     * Filters the product table globally across defined fields.
     */
    onGlobalFilter(table: any, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    /**
     * Opens a dialog to create a completely new product.
     */
    openNew() {
        this.product = {};
        this.manufacturingDate = null;
        this.entryDate = new Date();
        this.expiryDate = null;
        this.submitted = false;
        this.productDialog = true;
    }

    /**
     * Opens the dialog to edit an existing product.
     * @param product The product object to edit
     */
    editProduct(product: Product) {
        this.product = { ...product };
        this.manufacturingDate = new Date(product.manufacturingDate);
        this.entryDate = new Date(product.entryDate);
        this.expiryDate = new Date(product.expiryDate);
        this.productDialog = true;
    }

    /**
     * Prompts the user for confirmation and deletes the product via the API.
     * @param product The product to delete
     */
    deleteProduct(product: Product) {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete ' + product.name + '?',
            header: 'Confirm Deletion',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.productService.deleteProduct(product.id).subscribe({
                    next: () => {
                        this.products = this.products.filter((val) => val.id !== product.id);
                        this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Product deleted successfully.', life: 3000 });
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not delete product.', life: 3000 })
                });
            }
        });
    }

    /**
     * Hides the product editor dialog without saving.
     */
    hideDialog() {
        this.productDialog = false;
        this.submitted = false;
    }

    /**
     * Validates and saves the product (either creates a new one or updates an existing one).
     */
    saveProduct() {
        this.submitted = true;

        if (this.product.name?.trim()) {
            const request: ProductRequest = {
                name: this.product.name,
                description: this.product.description || '',
                price: this.product.price || 0,
                quantity: this.product.quantity || 0,
                reorderQuantity: this.product.reorderQuantity || 0,
                warehouseAddress: this.product.warehouseAddress || '',
                manufacturingDate: this.manufacturingDate?.toISOString() || new Date().toISOString(),
                entryDate: this.entryDate?.toISOString() || new Date().toISOString(),
                expiryDate: this.expiryDate?.toISOString() || new Date().toISOString()
            };

            if (this.product.id) {
                this.productService.updateProduct(this.product.id, request).subscribe({
                    next: () => {
                        this.loadProducts();
                        this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Product updated successfully.', life: 3000 });
                        this.productDialog = false;
                        this.product = {};
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not update product.', life: 3000 })
                });
            } else {
                this.productService.createProduct(request).subscribe({
                    next: () => {
                        this.loadProducts();
                        this.messageService.add({ severity: 'success', summary: 'Created', detail: 'Product created successfully.', life: 3000 });
                        this.productDialog = false;
                        this.product = {};
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not create product.', life: 3000 })
                });
            }
        }
    }

    /**
     * Triggers the corresponding LED on the warehouse hardware for a specific product item.
     * @param product The targeted product whose physical location will light up
     */
    triggerLED(product: Product) {
        console.log(`[LED] Signal sent to turn on LED at warehouse address: ${product.warehouseAddress}`);
        this.messageService.add({
            severity: 'info',
            summary: 'LED Activated',
            detail: `Product location (${product.warehouseAddress}) is highlighted.`,
            life: 3000
        });
        // API call to actual hardware can be implemented here later
    }
}
