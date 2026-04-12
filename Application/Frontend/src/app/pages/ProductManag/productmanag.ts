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
import { SelectModule } from 'primeng/select';
import { MessageService, ConfirmationService } from 'primeng/api';
import { RealProductService, Product, ProductRequest } from '../service/real-product.service';
import { SLPService, SLP } from '../service/slp.service';
import { inject } from '@angular/core';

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
        TagModule,
        SelectModule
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
                                            <p-button 
                                                [label]="locationTimers[product.id] > 0 ? locationTimers[product.id] + 's' : ''"
                                                [icon]="locationTimers[product.id] > 0 ? '' : 'pi pi-eye'" 
                                                [rounded]="true" [outlined]="true" [text]="true" 
                                                [severity]="locationTimers[product.id] > 0 ? 'warn' : 'info'" 
                                                [disabled]="locationTimers[product.id] > 0"
                                                (onClick)="triggerLED(product)" 
                                                pTooltip="Locate in warehouse" tooltipPosition="bottom">
                                            </p-button>
                                            <p-button icon="pi pi-pencil" [rounded]="true" [outlined]="true" [text]="true" severity="success" (onClick)="editProduct(product)" pTooltip="edit product" tooltipPosition="bottom"></p-button>
                                        </div>
                                    </td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </ng-template>
                </div>
            </div>
        </div>

            <p-dialog [(visible)]="productDialog" [style]="{ width: '750px' }" header="Détails du Produit" [modal]="true" [draggable]="false" [resizable]="false" styleClass="p-fluid rounded-xl shadow-2xl">
                <ng-template pTemplate="content">
                    <div class="flex flex-col gap-8 mt-4 px-2">
                        
                        <!-- Section: Informations Générales -->
                        <div class="section-group">
                            <div class="flex items-center gap-3 mb-4 border-b pb-2">
                                <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                    <i class="pi pi-box text-blue-600"></i>
                                </div>
                                <span class="font-bold text-gray-800 uppercase tracking-widest text-xs">Informations Générales</span>
                            </div>
                            <div class="flex flex-col gap-4">
                                <div class="field">
                                    <label for="name" class="font-bold text-sm text-gray-600 mb-1 block">Nom du Produit</label>
                                    <input type="text" pInputText id="name" [(ngModel)]="product.name" placeholder="Ex: Capteur Optique Industriel" class="p-inputtext-lg" required />
                                    <small class="text-red-500 block mt-1" *ngIf="submitted && !product.name">Le nom est obligatoire.</small>
                                </div>
                                <div class="field">
                                    <label for="description" class="font-bold text-sm text-gray-600 mb-1 block">Description détaillée</label>
                                    <textarea id="description" pInputTextarea [(ngModel)]="product.description" placeholder="Saisissez les caractéristiques du produit..." rows="3" class="w-full"></textarea>
                                </div>
                            </div>
                        </div>

                        <!-- Section: Stock & Prix -->
                        <div class="section-group">
                            <div class="flex items-center gap-3 mb-4 border-b pb-2">
                                <div class="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                    <i class="pi pi-chart-bar text-green-600"></i>
                                </div>
                                <span class="font-bold text-gray-800 uppercase tracking-widest text-xs">Stock & Tarification</span>
                            </div>
                            <div class="grid grid-cols-3 gap-6">
                                <div class="field">
                                    <label for="price" class="font-bold text-sm text-gray-600 mb-1 block">Prix Unitaire</label>
                                    <p-inputNumber id="price" [(ngModel)]="product.price" mode="currency" currency="TND" locale="en-TN" placeholder="0.00 DT"></p-inputNumber>
                                </div>
                                <div class="field">
                                    <label for="quantity" class="font-bold text-sm text-gray-600 mb-1 block">Qté en Stock</label>
                                    <p-inputNumber id="quantity" [(ngModel)]="product.quantity" [showButtons]="true" [min]="0" placeholder="0"></p-inputNumber>
                                </div>
                                <div class="field">
                                    <label for="reorderQuantity" class="font-bold text-sm text-gray-600 mb-1 block">Seuil d'Alerte</label>
                                    <p-inputNumber id="reorderQuantity" [(ngModel)]="product.reorderQuantity" [showButtons]="true" [min]="0" placeholder="0"></p-inputNumber>
                                </div>
                            </div>
                        </div>

                        <!-- Section: Localisation SLP -->
                        <div class="section-group p-5 bg-gradient-to-br from-indigo-50/50 to-blue-50/50 rounded-2xl border border-blue-100/50 shadow-sm">
                            <div class="flex items-center justify-between mb-5 border-b border-blue-100 pb-3">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-indigo-200 shadow-lg">
                                        <i class="pi pi-map-marker text-white text-sm"></i>
                                    </div>
                                    <span class="font-bold text-indigo-900 uppercase tracking-widest text-xs">Localisation Intelligente (SLP)</span>
                                </div>
                                <div *ngIf="product.slpIp" class="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-indigo-100 shadow-sm">
                                    <i class="pi pi-wifi text-indigo-500 text-xs"></i>
                                    <code class="text-[11px] font-bold text-indigo-600">{{product.slpIp}}</code>
                                </div>
                            </div>
                            
                            <div class="grid grid-cols-12 gap-6">
                                <div class="col-span-8">
                                    <label class="font-bold text-xs text-indigo-400 mb-1 block uppercase">Module SLP Sélectionné</label>
                                    <p-select [options]="slpList" [(ngModel)]="product.slpIp" optionLabel="name" optionValue="ipAddress" (onChange)="onSlpChange($event.value)" placeholder="Choisir un module actif..." class="w-full shadow-sm"></p-select>
                                </div>
                                <div class="col-span-4">
                                    <label class="font-bold text-xs text-indigo-400 mb-1 block uppercase">Pin LED (0-15)</label>
                                    <p-select [options]="availablePins" [(ngModel)]="product.slpPin" placeholder="Pin" [disabled]="!product.slpIp" class="w-full shadow-sm"></p-select>
                                </div>
                            </div>
                        </div>

                        <!-- Section: Suivi des Dates -->
                        <div class="section-group mb-4">
                            <div class="flex items-center gap-3 mb-4 border-b pb-2">
                                <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                                    <i class="pi pi-calendar text-orange-600"></i>
                                </div>
                                <span class="font-bold text-gray-800 uppercase tracking-widest text-xs">Suivi Logistique</span>
                            </div>
                            <div class="grid grid-cols-3 gap-6">
                                <div class="field">
                                    <label class="text-[11px] font-bold text-gray-500 mb-1 block">FABRICATION</label>
                                    <p-datepicker [(ngModel)]="manufacturingDate" [showIcon]="true" appendTo="body" dateFormat="dd/mm/yy" placeholder="JJ/MM/AAAA"></p-datepicker>
                                </div>
                                <div class="field">
                                    <label class="text-[11px] font-bold text-gray-500 mb-1 block">ENTRÉE STOCK</label>
                                    <p-datepicker [(ngModel)]="entryDate" [showIcon]="true" appendTo="body" dateFormat="dd/mm/yy" placeholder="JJ/MM/AAAA"></p-datepicker>
                                </div>
                                <div class="field">
                                    <label class="text-[11px] font-bold text-gray-500 mb-1 block">EXPIRATION</label>
                                    <p-datepicker [(ngModel)]="expiryDate" [showIcon]="true" appendTo="body" dateFormat="dd/mm/yy" placeholder="JJ/MM/AAAA"></p-datepicker>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template pTemplate="footer">
                    <div class="flex justify-end items-center gap-3 p-4 bg-gray-50 rounded-b-xl border-t">
                        <p-button label="Cancel" icon="pi pi-times" [text]="true" severity="secondary" (onClick)="hideDialog()" class="px-2"></p-button>
                        <p-button label="Save Product" icon="pi pi-check" severity="success" (onClick)="saveProduct()" [raised]="true" class="px-4"></p-button>
                    </div>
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

    slpList: SLP[] = [];
    availablePins: number[] = [];
    locationTimers: { [key: string]: number } = {};

    private slpService = inject(SLPService);

    constructor(private productService: RealProductService, private messageService: MessageService, private confirmationService: ConfirmationService) { }

    /**
     * Component initialization hook. Loads products on startup.
     */
    ngOnInit() {
        this.loadProducts();
        this.loadSLPs();
    }

    loadSLPs() {
        this.slpService.getSLPs().subscribe(data => this.slpList = data);
    }

    onSlpChange(ip: string) {
        if (ip) {
            this.slpService.getAvailablePins(ip).subscribe(data => {
                this.availablePins = data;
                // Si on édite et que le pin actuel n'est pas dans la liste (ce qui est normal car il est utilisé), on l'ajoute
                if (this.product.slpPin !== undefined && this.product.slpIp === ip && !this.availablePins.includes(this.product.slpPin)) {
                    this.availablePins.push(this.product.slpPin);
                    this.availablePins.sort((a, b) => a - b);
                }
            });
        }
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
        this.availablePins = [];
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
        if (this.product.slpIp) {
            this.onSlpChange(this.product.slpIp);
        }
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
                warehouseAddress: this.slpList.find(s => s.ipAddress === this.product.slpIp)?.name + ` (Pin ${this.product.slpPin})` || 'Non assigné',
                manufacturingDate: this.manufacturingDate?.toISOString() || new Date().toISOString(),
                entryDate: this.entryDate?.toISOString() || new Date().toISOString(),
                expiryDate: this.expiryDate?.toISOString() || new Date().toISOString(),
                slpIp: this.product.slpIp,
                slpPin: this.product.slpPin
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
        // Start showing 'Working...' or similar if needed, but here we just wait for confirmation
        this.productService.locateProduct(product.id).subscribe({
            next: () => {
                // Success: Hardware is now active (or just about to be)
                this.messageService.add({
                    severity: 'info',
                    summary: 'LED Activée',
                    detail: `Localisation de ${product.name} active.`,
                    life: 2000
                });

                // Start countdown precisely after receiving the response
                // We use 10s to match the firmware DISPLAY_DURATION
                this.locationTimers[product.id] = 10;
                
                const interval = setInterval(() => {
                    if (this.locationTimers[product.id] > 0) {
                        this.locationTimers[product.id]--;
                    }
                    
                    if (this.locationTimers[product.id] <= 0) {
                        clearInterval(interval);
                        delete this.locationTimers[product.id];
                    }
                }, 1000);
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Erreur',
                    detail: 'Le module SLP est injoignable ou non configuré.',
                    life: 3000
                });
            }
        });
    }
}
