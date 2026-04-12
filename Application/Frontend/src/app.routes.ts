import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { UserProfile } from '@/pages/UserProfile/userprofile';
import { UserManag } from '@/pages/UserManag/usermanag';
import { RoleManag } from '@/pages/RoleManag/rolemanag';
import { ProductManag } from '@/pages/ProductManag/productmanag';
import { HubAgents } from '@/pages/HubManager/hub-manager';
import { OrderComponent } from './app/pages/order/order.component';
import { HubAgentOrders } from './app/pages/HubAgent/hub-agent-orders';

import { authGuard } from './app/guard/auth.guard';
import { roleGuard } from './app/guard/role.guard';

export const appRoutes: Routes = [
    { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: Dashboard },
            {
                path: 'usermanag',
                component: UserManag,
                canActivate: [roleGuard],
                data: { roles: ['Admin'] }
            },
            {
                path: 'rolemanag',
                component: RoleManag,
                canActivate: [roleGuard],
                data: { roles: ['Admin'] }
            },
            {
                path: 'productmanag',
                component: ProductManag,
                canActivate: [roleGuard],
                data: { roles: ['ManagerEntrepot', 'HubManager'] }
            },
            {
                path: 'hubagents',
                component: HubAgents,
                canActivate: [roleGuard],
                data: { roles: ['HubManager'] }
            },
            {
                path: 'orders',
                component: OrderComponent,
                canActivate: [roleGuard],
                data: { roles: ['HubManager'] }
            },
            {
                path: 'agent-orders',
                component: HubAgentOrders,
                canActivate: [roleGuard],
                data: { roles: ['HubAgent'] }
            },
            {
                path: 'slp',
                loadComponent: () => import('./app/pages/HubManager/slp-manag').then((m) => m.SlpManag),
                canActivate: [roleGuard],
                data: { roles: ['HubManager'] }
            },
            { path: 'myprofile', component: UserProfile },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'documentation', component: Documentation },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') }
        ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];
