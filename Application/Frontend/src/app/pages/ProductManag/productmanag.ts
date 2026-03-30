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
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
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
        ToolbarModule,
        ConfirmDialogModule
    ],
    providers: [MessageService, ConfirmationService],
    template: `
        <div class="card">
            <p-toast></p-toast>
            <p-toolbar styleClass="mb-4 gap-2">
                <ng-template pTemplate="left">
                    <p-button label="Nouveau" icon="pi pi-plus" severity="success" (onClick)="openNew()"></p-button>
                </ng-template>
            </p-toolbar>

            <p-table #dt [value]="products" [rows]="10" [paginator]="true" [globalFilterFields]="['name', 'description', 'warehouseAddress']" [tableStyle]="{ 'min-width': '75rem' }" [rowHover]="true" dataKey="id" currentPageReportTemplate="Affichage de {first} à {last} sur {totalRecords} produits" [showCurrentPageReport]="true">
                <ng-template pTemplate="caption">
                    <div class="flex align-items-center justify-content-between">
                        <h5 class="m-0">Gérer les Produits</h5>
                        <span class="p-input-icon-left">
                            <i class="pi pi-search"></i>
                            <input pInputText type="text" (input)="onGlobalFilter(dt, $event)" placeholder="Rechercher..." />
                        </span>
                    </div>
                </ng-template>
                <ng-template pTemplate="header">
                    <tr>
                        <th pSortableColumn="name">Nom <p-sortIcon field="name"></p-sortIcon></th>
                        <th>Description</th>
                        <th pSortableColumn="price">Prix <p-sortIcon field="price"></p-sortIcon></th>
                        <th pSortableColumn="quantity">Qté <p-sortIcon field="quantity"></p-sortIcon></th>
                        <th>Entrée</th>
                        <th>Expiration</th>
                        <th>Adresse Entrepôt</th>
                        <th>Actions</th>
                    </tr>
                </ng-template>
                <ng-template pTemplate="body" let-product>
                    <tr>
                        <td>{{ product.name }}</td>
                        <td>{{ product.description }}</td>
                        <td>{{ product.price | currency : 'TND' }}</td>
                        <td>{{ product.quantity }}</td>
                        <td>{{ product.entryDate | date : 'dd/MM/yyyy' }}</td>
                        <td>{{ product.expiryDate | date : 'dd/MM/yyyy' }}</td>
                        <td>{{ product.warehouseAddress }}</td>
                        <td>
                            <p-button icon="pi pi-pencil" class="mr-2" [rounded]="true" [outlined]="true" severity="success" (onClick)="editProduct(product)"></p-button>
                            <p-button icon="pi pi-trash" severity="danger" [rounded]="true" [outlined]="true" (onClick)="deleteProduct(product)"></p-button>
                        </td>
                    </tr>
                </ng-template>
            </p-table>

            <p-dialog [(visible)]="productDialog" [style]="{ width: '450px' }" header="Détails du Produit" [modal]="true" styleClass="p-fluid">
                <ng-template pTemplate="content">
                    <div class="field">
                        <label for="name">Nom</label>
                        <input type="text" pInputText id="name" [(ngModel)]="product.name" required autofocus />
                        <small class="p-error" *ngIf="submitted && !product.name">Le nom est requis.</small>
                    </div>
                    <div class="field">
                        <label for="description">Description</label>
                        <textarea id="description" pInputTextarea [(ngModel)]="product.description" required rows="3" cols="20"></textarea>
                    </div>

                    <div class="formgrid grid">
                        <div class="field col">
                            <label for="price">Prix</label>
                            <p-inputNumber id="price" [(ngModel)]="product.price" mode="currency" currency="TND" locale="fr-TN"></p-inputNumber>
                        </div>
                        <div class="field col">
                            <label for="quantity">Quantité</label>
                            <p-inputNumber id="quantity" [(ngModel)]="product.quantity"></p-inputNumber>
                        </div>
                    </div>

                    <div class="field">
                        <label for="warehouseAddress">Adresse Entrepôt (Localisation)</label>
                        <input type="text" pInputText id="warehouseAddress" [(ngModel)]="product.warehouseAddress" required />
                    </div>

                    <div class="field">
                        <label for="manufacturingDate">Date de Fabrication</label>
                        <p-datepicker id="manufacturingDate" [(ngModel)]="manufacturingDate" [showIcon]="true"></p-datepicker>
                    </div>

                    <div class="field">
                        <label for="entryDate">Date d'Entrée</label>
                        <p-datepicker id="entryDate" [(ngModel)]="entryDate" [showIcon]="true"></p-datepicker>
                    </div>

                    <div class="field">
                        <label for="expiryDate">Date d'Expiration (Périmer)</label>
                        <p-datepicker id="expiryDate" [(ngModel)]="expiryDate" [showIcon]="true"></p-datepicker>
                    </div>
                </ng-template>

                <ng-template pTemplate="footer">
                    <p-button label="Annuler" icon="pi pi-times" [text]="true" (onClick)="hideDialog()"></p-button>
                    <p-button label="Enregistrer" icon="pi pi-check" [text]="true" (onClick)="saveProduct()"></p-button>
                </ng-template>
            </p-dialog>

            <p-confirmDialog [style]="{ width: '450px' }"></p-confirmDialog>
        </div>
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

    constructor(private productService: RealProductService, private messageService: MessageService, private confirmationService: ConfirmationService) {}

    ngOnInit() {
        this.loadProducts();
    }

    loadProducts() {
        this.productService.getProducts().subscribe({
            next: (data) => (this.products = data),
            error: (err) => this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les produits', life: 3000 })
        });
    }

    onGlobalFilter(table: any, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    openNew() {
        this.product = {};
        this.manufacturingDate = null;
        this.entryDate = new Date();
        this.expiryDate = null;
        this.submitted = false;
        this.productDialog = true;
    }

    editProduct(product: Product) {
        this.product = { ...product };
        this.manufacturingDate = new Date(product.manufacturingDate);
        this.entryDate = new Date(product.entryDate);
        this.expiryDate = new Date(product.expiryDate);
        this.productDialog = true;
    }

    deleteProduct(product: Product) {
        this.confirmationService.confirm({
            message: 'Êtes-vous sûr de vouloir supprimer ' + product.name + ' ?',
            header: 'Confirmer',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.productService.deleteProduct(product.id).subscribe({
                    next: () => {
                        this.products = this.products.filter((val) => val.id !== product.id);
                        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Produit supprimé', life: 3000 });
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Échec de la suppression', life: 3000 })
                });
            }
        });
    }

    hideDialog() {
        this.productDialog = false;
        this.submitted = false;
    }

    saveProduct() {
        this.submitted = true;

        if (this.product.name?.trim()) {
            const request: ProductRequest = {
                name: this.product.name,
                description: this.product.description || '',
                price: this.product.price || 0,
                quantity: this.product.quantity || 0,
                warehouseAddress: this.product.warehouseAddress || '',
                manufacturingDate: this.manufacturingDate?.toISOString() || new Date().toISOString(),
                entryDate: this.entryDate?.toISOString() || new Date().toISOString(),
                expiryDate: this.expiryDate?.toISOString() || new Date().toISOString()
            };

            if (this.product.id) {
                this.productService.updateProduct(this.product.id, request).subscribe({
                    next: () => {
                        this.loadProducts();
                        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Produit mis à jour', life: 3000 });
                        this.productDialog = false;
                        this.product = {};
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Échec de la mise à jour', life: 3000 })
                });
            } else {
                this.productService.createProduct(request).subscribe({
                    next: () => {
                        this.loadProducts();
                        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Produit créé', life: 3000 });
                        this.productDialog = false;
                        this.product = {};
                    },
                    error: () => this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Échec de la création', life: 3000 })
                });
            }
        }
    }
}
