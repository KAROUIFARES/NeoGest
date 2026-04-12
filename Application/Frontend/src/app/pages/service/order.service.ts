import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItem {
    productId: string;
    productName?: string;
    unitPrice?: number;
    quantity: number;
    warehouseAddress?: string;
    slpIp?: string;
    slpPin?: number;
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
    assignedAgentId?: string;
    assignedAgentName?: string;
    preparationRemark?: string;
}

export interface CachedProduct {
    id: string;
    name: string;
    description: string;
    price: number;
    availableQuantity: number;
    warehouseAddress?: string;
    slpIp?: string;
    slpPin?: number;
}

import { API_BASE_URL } from '../../api-config';

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    private readonly API_URL = `${API_BASE_URL}/neogest/api/orders`;
    private http = inject(HttpClient);

    getOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(this.API_URL);
    }

    getMyOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(`${this.API_URL}/my-orders`);
    }

    getHubAgents(): Observable<any[]> {
        return this.http.get<any[]>(`${API_BASE_URL}/neogest/api/user/hubagents`);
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

    assignOrder(id: string, agentId: string, agentName: string, remark: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/${id}/assign`, { agentId, agentName, remark });
    }

    completePreparation(id: string): Observable<void> {
        return this.http.post<void>(`${this.API_URL}/${id}/complete`, {});
    }
}
