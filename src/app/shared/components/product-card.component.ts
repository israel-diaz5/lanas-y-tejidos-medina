import { Component, inject, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <article class="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft">
      <div class="relative overflow-hidden">
        <a [routerLink]="['/productos', product().id]">
          <img
            [src]="product().imagen"
            [alt]="product().nombre"
            (error)="onImgError($event)"
            class="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </a>
        <span class="chip absolute left-3 top-3 bg-white/90 text-verde-700">{{ product().categoria }}</span>
        <button
          type="button"
          (click)="toggleWishlist()"
          class="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-rosa-500 transition hover:scale-110"
          [attr.aria-label]="wished() ? 'Quitar de favoritos' : 'Agregar a favoritos'"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" [attr.fill]="wished() ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>

      <div class="flex flex-1 flex-col p-4">
        <a [routerLink]="['/productos', product().id]" class="font-serif text-lg font-semibold text-verde-700 hover:text-rosa-600">{{ product().nombre }}</a>

        <div class="mt-3 grid grid-cols-2 gap-2 text-center">
          <div class="rounded-xl bg-crema px-2 py-2">
            <p class="text-[11px] uppercase tracking-wide text-grisTexto">Unidad</p>
            <p class="text-sm font-bold text-verde-700">{{ product().unidad | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</p>
          </div>
          <div class="rounded-xl bg-rosa-50 px-2 py-2">
            <p class="text-[11px] uppercase tracking-wide text-rosa-500">Paquete</p>
            <p class="text-sm font-bold text-rosa-600">{{ product().paquete | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</p>
          </div>
        </div>

        <div class="mt-4 flex items-center justify-between">
          <span class="text-xs font-medium text-grisTexto">Cantidad</span>
          <div class="inline-flex items-center rounded-full border border-verde-200 bg-crema">
            <button type="button" (click)="dec()" class="grid h-8 w-8 place-items-center rounded-full text-verde-700 hover:bg-rosa-50">−</button>
            <span class="w-8 text-center text-sm font-semibold">{{ qty() }}</span>
            <button type="button" (click)="inc()" class="grid h-8 w-8 place-items-center rounded-full text-verde-700 hover:bg-rosa-50">+</button>
          </div>
        </div>

        <div class="mt-auto grid grid-cols-2 gap-2 pt-4">
          <button type="button" (click)="add('unidad')" class="btn-outline px-2 text-xs">+ Unidad</button>
          <button type="button" (click)="add('paquete')" class="btn-primary px-2 text-xs">+ Paquete</button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();

  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly qty = signal(1);

  wished(): boolean {
    return this.auth.isWishlisted(this.product().id);
  }

  inc(): void {
    this.qty.update((q) => q + 1);
  }
  dec(): void {
    this.qty.update((q) => Math.max(1, q - 1));
  }

  add(tipo: 'unidad' | 'paquete'): void {
    this.cart.add(this.product(), tipo, this.qty());
    this.toast.success(`${this.qty()} × ${this.product().nombre} (${tipo}) agregado`);
    this.cart.open();
    this.qty.set(1);
  }

  toggleWishlist(): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Inicia sesión para guardar favoritos.');
      return;
    }
    this.auth.toggleWishlist(this.product().id);
    this.toast.success(this.wished() ? 'Añadido a favoritos' : 'Quitado de favoritos');
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = 'assets/img/logo.png';
  }
}
