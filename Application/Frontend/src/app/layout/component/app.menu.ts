import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { AuthService } from '../../pages/service/auth.service';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        <ng-container *ngFor="let item of model; let i = index">
            <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
            <li *ngIf="item.separator" class="menu-separator"></li>
        </ng-container>
    </ul> `
})
export class AppMenu implements OnInit {
    model: any[] = [];
    private authService = inject(AuthService);

    ngOnInit() {
        const userRole = this.authService.getRole();

        const fullMenu = [
            {
                label: 'Home',
                items: [
                    { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard'] },
                    { label: 'My Profile', icon: 'pi pi-fw pi-user', routerLink: ['/myprofile'] }
                ]
            },
            {
                label: 'User Management',
                visible: userRole === 'Admin',
                items: [
                    { label: 'Manage Users', icon: 'pi pi-fw pi-users', routerLink: ['/usermanag'] },
                    { label: 'Manage Roles', icon: 'pi pi-fw pi-user-edit', routerLink: ['/rolemanag'] }
                ]
            },
            {
                label: 'Warehouse',
                visible: userRole === 'ManagerEntrepot' || userRole === 'HubManager',
                items: [
                    { label: 'Manage Products', icon: 'pi pi-fw pi-box', routerLink: ['/productmanag'], visible: userRole === 'ManagerEntrepot' || userRole === 'HubManager' },
                    { label: 'Manage SLP', icon: 'pi pi-fw pi-map', routerLink: ['/slp'], visible: userRole === 'HubManager' },
                    { label: 'Manage Orders', icon: 'pi pi-fw pi-shopping-cart', routerLink: ['/orders'], visible: userRole === 'HubManager' },
                    { label: 'Hub Agents', icon: 'pi pi-fw pi-users', routerLink: ['/hubagents'], visible: userRole === 'HubManager' }
                ]
            },
            {
                label: 'Hub Agent Tasks',
                visible: userRole === 'HubAgent',
                items: [
                    { label: 'My Orders to Prepare', icon: 'pi pi-fw pi-list', routerLink: ['/agent-orders'], visible: userRole === 'HubAgent' }
                ]
            }
        ];

        // Filter menu based on visibility
        this.model = fullMenu.filter(item => item.visible !== false);
    }
}
