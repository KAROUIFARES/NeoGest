import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    quantity: number;
    entryDate: string;
    manufacturingDate: string;
    expiryDate: string;
    warehouseAddress: string;
    reorderQuantity: number;
}

export interface ProductRequest {
    name: string;
    description: string;
    price: number;
    quantity: number;
    entryDate: string;
    manufacturingDate: string;
    expiryDate: string;
    warehouseAddress: string;
    reorderQuantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class RealProductService {
    private apiUrl = 'http://localhost:5200/product'; // Routed by Ocelot to 5000/api/Product

    constructor(private http: HttpClient) {}

    getProducts(): Observable<Product[]> {
        return this.http.get<Product[]>(this.apiUrl);
    }

    getProduct(id: string): Observable<Product> {
        return this.http.get<Product>(`${this.apiUrl}/${id}`);
    }

    createProduct(product: ProductRequest): Observable<Product> {
        return this.http.post<Product>(this.apiUrl, product);
    }

    updateProduct(id: string, product: ProductRequest): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/${id}`, product);
    }

    deleteProduct(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
