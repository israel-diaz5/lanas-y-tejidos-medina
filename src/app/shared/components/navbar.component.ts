import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur shadow-sm">
      <nav class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a routerLink="/" class="flex items-center gap-2" (click)="closeMenu()">
          <img src="assets/img/logo.png" alt="Lanas Medina" class="h-11 w-11 rounded-full object-cover ring-2 ring-rosa-200" />
          <span class="font-serif text-lg font-bold leading-tight text-verde-700">
            Lanas <span class="text-rosa-500">Medina</span>
          </span>
        </a>

        <ul class="hidden items-center gap-1 md:flex">
          @for (link of links; track link.path) {
            <li>
              <a
                [routerLink]="link.path"
                routerLinkActive="bg-rosa-50 text-rosa-600"
                [routerLinkActiveOptions]="{ exact: link.exact }"
                class="rounded-lg px-3 py-2 text-sm font-medium text-verde-700 transition hover:bg-rosa-50 hover:text-rosa-600"
              >
                {{ link.label }}
              </a>
            </li>
          }
        </ul>

        <div class="flex items-center gap-2">
          @if (auth.isLoggedIn()) {
            <div class="relative hidden sm:block">
              <button
                type="button"
                (click)="userMenu.set(!userMenu())"
                class="flex items-center gap-2 rounded-full border border-verde-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-medium text-verde-700 hover:border-rosa-300"
              >
                <span class="grid h-7 w-7 place-items-center rounded-full bg-verde-300 text-xs font-bold text-white">
                  {{ initials() }}
                </span>
                <span class="max-w-[8rem] truncate">{{ auth.user()!.name }}</span>
              </button>
              @if (userMenu()) {
                <div class="absolute right-0 mt-2 w-52 animate-fade-in rounded-xl border border-verde-100 bg-white p-1.5 shadow-soft">
                  @if (auth.isAdmin()) {
                    <a routerLink="/dashboard/admin" (click)="userMenu.set(false)" class="block rounded-lg px-3 py-2 text-sm text-verde-700 hover:bg-rosa-50">Panel Admin</a>
                  } @else {
                    <a routerLink="/dashboard/client" (click)="userMenu.set(false)" class="block rounded-lg px-3 py-2 text-sm text-verde-700 hover:bg-rosa-50">Mi cuenta</a>
                  }
                  <span class="my-1 block h-px bg-verde-100"></span>
                  <button type="button" (click)="logout()" class="block w-full rounded-lg px-3 py-2 text-left text-sm text-rosa-600 hover:bg-rosa-50">Cerrar sesión</button>
                </div>
              }
            </div>
          } @else {
            <a routerLink="/login" class="hidden rounded-lg px-3 py-2 text-sm font-medium text-verde-700 hover:text-rosa-600 sm:inline-flex">Ingresar</a>
          }

          <button
            type="button"
            (click)="cart.open()"
            class="relative grid h-10 w-10 place-items-center rounded-full text-verde-700 transition hover:bg-rosa-50"
            aria-label="Abrir carrito"
          >
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            @if (cart.count() > 0) {
              <span class="absolute -right-0.5 -top-0.5 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-rosa-500 px-1 text-[11px] font-bold text-white">
                {{ cart.count() }}
              </span>
            }
          </button>

          <button
            type="button"
            (click)="mobileMenu.set(!mobileMenu())"
            class="grid h-10 w-10 place-items-center rounded-full text-verde-700 hover:bg-rosa-50 md:hidden"
            aria-label="Abrir menú"
          >
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </nav>

      @if (mobileMenu()) {
        <div class="border-t border-verde-100 bg-white px-4 py-3 md:hidden">
          <ul class="flex flex-col gap-1">
            @for (link of links; track link.path) {
              <li>
                <a [routerLink]="link.path" (click)="closeMenu()" routerLinkActive="bg-rosa-50 text-rosa-600" [routerLinkActiveOptions]="{ exact: link.exact }" class="block rounded-lg px-3 py-2 text-sm font-medium text-verde-700 hover:bg-rosa-50">{{ link.label }}</a>
              </li>
            }
            <li class="my-1 h-px bg-verde-100"></li>
            @if (auth.isLoggedIn()) {
              <li><a [routerLink]="auth.isAdmin() ? '/dashboard/admin' : '/dashboard/client'" (click)="closeMenu()" class="block rounded-lg px-3 py-2 text-sm font-medium text-verde-700 hover:bg-rosa-50">{{ auth.isAdmin() ? 'Panel Admin' : 'Mi cuenta' }}</a></li>
              <li><button type="button" (click)="logout()" class="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rosa-600 hover:bg-rosa-50">Cerrar sesión</button></li>
            } @else {
              <li><a routerLink="/login" (click)="closeMenu()" class="block rounded-lg px-3 py-2 text-sm font-medium text-verde-700 hover:bg-rosa-50">Ingresar</a></li>
              <li><a routerLink="/registro" (click)="closeMenu()" class="block rounded-lg px-3 py-2 text-sm font-medium text-rosa-600 hover:bg-rosa-50">Crear cuenta</a></li>
            }
          </ul>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);

  readonly mobileMenu = signal(false);
  readonly userMenu = signal(false);

  readonly links = [
    { path: '/', label: 'Inicio', exact: true },
    { path: '/colecciones', label: 'Colecciones', exact: false },
    { path: '/productos', label: 'Productos', exact: false },
    { path: '/contacto', label: 'Contacto', exact: false },
  ];

  initials(): string {
    const name = this.auth.user()?.name ?? '';
    return name
      .split(' ')
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');
  }

  closeMenu(): void {
    this.mobileMenu.set(false);
    this.userMenu.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.closeMenu();
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.closeMenu();
  }
}
