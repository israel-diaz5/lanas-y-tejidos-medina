import { Routes } from '@angular/router';
import { adminGuard, clientGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
    title: 'Lanas y Tejidos Medina',
  },
  {
    path: 'colecciones',
    loadComponent: () =>
      import('./pages/collections/collections.component').then((m) => m.CollectionsComponent),
    title: 'Colecciones | Lanas Medina',
  },
  {
    path: 'productos',
    loadComponent: () =>
      import('./pages/catalog/catalog.component').then((m) => m.CatalogComponent),
    title: 'Catálogo | Lanas Medina',
  },
  {
    path: 'productos/:id',
    loadComponent: () =>
      import('./pages/product-detail/product-detail.component').then(
        (m) => m.ProductDetailComponent,
      ),
    title: 'Producto | Lanas Medina',
  },
  {
    path: 'contacto',
    loadComponent: () =>
      import('./pages/contact/contact.component').then((m) => m.ContactComponent),
    title: 'Contacto | Lanas Medina',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login.component').then((m) => m.LoginComponent),
    title: 'Ingresar | Lanas Medina',
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/auth/register.component').then((m) => m.RegisterComponent),
    title: 'Crear cuenta | Lanas Medina',
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./pages/checkout/checkout.component').then((m) => m.CheckoutComponent),
    title: 'Checkout | Lanas Medina',
  },
  {
    path: 'dashboard/client',
    canActivate: [clientGuard],
    loadComponent: () =>
      import('./pages/dashboard/client-dashboard.component').then(
        (m) => m.ClientDashboardComponent,
      ),
    title: 'Mi cuenta | Lanas Medina',
  },
  {
    path: 'dashboard/admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent,
      ),
    title: 'Panel Admin | Lanas Medina',
  },
  { path: '**', redirectTo: '' },
];
