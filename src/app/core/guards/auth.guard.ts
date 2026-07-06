import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);
  if (auth.isLoggedIn()) return true;
  toast.info('Inicia sesión para continuar.');
  return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
};

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);
  if (auth.isAdmin()) return true;
  if (!auth.isLoggedIn()) {
    toast.info('Acceso restringido. Inicia sesión como administrador.');
    return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
  }
  toast.error('No tienes permisos de administrador.');
  return router.createUrlTree(['/dashboard/client']);
};

export const clientGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  return router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
};
