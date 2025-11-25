import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'auth/forgot-password',
    loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      },
      {
        path: 'home',
        loadComponent: () => import('./features/dashboard/views/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/dashboard/views/users/users.component').then(m => m.UsersComponent)
      },
      {
        path: 'inventory',
        loadComponent: () => import('./features/dashboard/views/inventory/inventory.component').then(m => m.InventoryComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./features/dashboard/views/orders/orders.component').then(m => m.OrdersComponent)
      },
      {
        path: 'preparation',
        loadComponent: () => import('./features/dashboard/views/preparation/preparation.component').then(m => m.PreparationComponent)
      },
      {
        path: 'review',
        loadComponent: () => import('./features/dashboard/views/review/review.component').then(m => m.ReviewComponent)
      },
      {
        path: 'delivery',
        loadComponent: () => import('./features/dashboard/views/delivery/delivery.component').then(m => m.DeliveryComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/auth/login'
  }
];
