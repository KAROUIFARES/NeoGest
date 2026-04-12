import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SLP {
    id: string;
    name: string;
    ipAddress: string;
    totalPins: number;
    availablePins: number;
    isActive: boolean;
}

export interface SLPRequest {
    name: string;
    ipAddress: string;
    totalPins?: number;
}

import { API_BASE_URL } from '../../api-config';

@Injectable({
    providedIn: 'root'
})
export class SLPService {
    private http = inject(HttpClient);
    private readonly baseUrl = `${API_BASE_URL}/neogest/api/slp`;

    getSLPs(): Observable<SLP[]> {
        return this.http.get<SLP[]>(this.baseUrl);
    }

    getAvailablePins(ip: string): Observable<number[]> {
        return this.http.get<number[]>(`${this.baseUrl}/${ip}/available-pins`);
    }

    createSLP(slp: SLPRequest): Observable<SLP> {
        return this.http.post<SLP>(this.baseUrl, slp);
    }

    deleteSLP(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    toggleStatus(id: string): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/${id}/toggle`, {});
    }
}
