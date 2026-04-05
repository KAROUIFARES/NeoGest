import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItem {
    productId: string;
    productName?: string;
    unitPrice?: number;
    quantity: number;
}

export interface Order {
    id?: string;
    orderNumber?: string;
    createdDate?: string;
    totalPrice?: number;
    firstName: string;
    lastName: string;
    phone: string;
    status?: string;
    items: OrderItem[];
}

export interface CachedProduct {
    id: string;
    name: string;
    description: string;
    price: number;
    availableQuantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private readonly API_URL = 'http://localhost:5200/neogest/api/orders';
    private http = inject(HttpClient);

    getOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(this.API_URL);
    }

    getProducts(): Observable<CachedProduct[]> {
        return this.http.get<CachedProduct[]>(`${this.API_URL}/products`);
    }

    createOrder(order: Order): Observable<Order> {
        return this.http.post<Order>(this.API_URL, order);
    }

    confirmOrder(id: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/${id}/confirm`, {});
    }

    cancelOrder(id: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/${id}/cancel`, {});
    }
}
