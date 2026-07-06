import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    @if (cart.isOpen()) {
      <div class="fixed inset-0 z-50">
        <button type="button" aria-label="Cerrar carrito" class="absolute inset-0 animate-fade-in bg-black/40" (click)="cart.close()"></button>
        <aside class="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-in flex-col bg-crema shadow-2xl">
          <header class="flex items-center justify-between border-b border-verde-100 bg-white px-5 py-4">
            <h2 class="font-serif text-lg font-bold text-verde-700">Tu carrito <span class="text-rosa-500">({{ cart.count() }})</span></h2>
            <button type="button" (click)="cart.close()" class="grid h-9 w-9 place-items-center rounded-full text-verde-700 hover:bg-rosa-50" aria-label="Cerrar">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </header>

          <div class="flex-1 overflow-y-auto thin-scroll px-5 py-4">
            @if (cart.isEmpty()) {
              <div class="grid h-full place-items-center text-center">
                <div>
                  <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-rosa-50 text-rosa-400">
                    <svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                  </div>
                  <p class="text-sm text-grisTexto">Tu carrito está vacío.</p>
                  <button type="button" (click)="goCatalog()" class="btn-outline mt-4">Ver catálogo</button>
                </div>
              </div>
            } @else {
              <ul class="space-y-3">
                @for (item of cart.items(); track item.productId + '-' + item.tipo) {
                  <li class="flex animate-fade-in gap-3 rounded-2xl bg-white p-3 shadow-card">
                    <img [src]="item.imagen" [alt]="item.nombre" class="h-16 w-16 shrink-0 rounded-xl object-cover" />
                    <div class="flex flex-1 flex-col">
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <p class="text-sm font-semibold leading-tight text-verde-700">{{ item.nombre }}</p>
                          <span class="chip mt-1 bg-verde-100 text-verde-700 capitalize">{{ item.tipo }}</span>
                        </div>
                        <button type="button" (click)="cart.remove(item.productId, item.tipo)" class="text-grisTexto hover:text-rosa-500" aria-label="Quitar">
                          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path></svg>
                        </button>
                      </div>
                      <div class="mt-2 flex items-center justify-between">
                        <div class="inline-flex items-center rounded-full border border-verde-200 bg-crema">
                          <button type="button" (click)="cart.decrement(item.productId, item.tipo)" class="grid h-7 w-7 place-items-center rounded-full text-verde-700 hover:bg-rosa-50">−</button>
                          <span class="w-7 text-center text-sm font-semibold">{{ item.cantidad }}</span>
                          <button type="button" (click)="cart.increment(item.productId, item.tipo)" class="grid h-7 w-7 place-items-center rounded-full text-verde-700 hover:bg-rosa-50">+</button>
                        </div>
                        <span class="text-sm font-bold text-rosa-600">{{ item.precio * item.cantidad | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</span>
                      </div>
                    </div>
                  </li>
                }
              </ul>
            }
          </div>

          @if (!cart.isEmpty()) {
            <footer class="border-t border-verde-100 bg-white px-5 py-4">
              <dl class="space-y-1 text-sm">
                <div class="flex justify-between text-grisTexto"><dt>Subtotal</dt><dd>{{ cart.subtotal() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div>
                @if (cart.discount() > 0) {
                  <div class="flex justify-between text-verde-600"><dt>Descuento (5%)</dt><dd>−{{ cart.discount() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div>
                }
                <div class="flex justify-between text-grisTexto"><dt>IGV (18%)</dt><dd>{{ cart.tax() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div>
                <div class="flex justify-between border-t border-verde-100 pt-2 text-base font-bold text-verde-700"><dt>Total</dt><dd class="text-rosa-600">{{ cart.total() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div>
              </dl>
              <div class="mt-4 space-y-2">
                <button type="button" (click)="checkoutWhatsApp()" class="btn-secondary w-full">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2m5.8 14.06c-.24.68-1.42 1.32-1.96 1.36-.5.04-.5.4-3.16-.66-2.66-1.06-4.34-3.78-4.48-3.96-.12-.18-1.06-1.42-1.06-2.7s.66-1.92.9-2.18c.24-.26.52-.32.7-.32h.5c.16 0 .38-.06.6.46.24.56.8 1.94.86 2.08.06.14.1.3.02.48-.34.68-.7.66-.44 1.12.94 1.62 1.9 2.18 3.4 2.92.26.12.4.1.56-.06.16-.18.64-.74.82-1 .18-.24.36-.2.6-.12.24.1 1.58.74 1.84.88.26.14.44.2.5.32.06.12.06.66-.18 1.34"></path></svg>
                  Pedir por WhatsApp
                </button>
                <button type="button" (click)="goCheckout()" class="btn-primary w-full">Checkout con pago</button>
                <button type="button" (click)="cart.clear()" class="btn-ghost w-full text-xs">Vaciar carrito</button>
              </div>
            </footer>
          }
        </aside>
      </div>
    }
  `,
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  goCatalog(): void {
    this.cart.close();
    this.router.navigate(['/productos']);
  }

  goCheckout(): void {
    this.cart.close();
    this.router.navigate(['/checkout']);
  }

  async checkoutWhatsApp(): Promise<void> {
    const totals = {
      subtotal: this.cart.subtotal(),
      tax: this.cart.tax(),
      discount: this.cart.discount(),
      total: this.cart.total(),
    };
    const user = this.auth.user();
    const url = this.orders.buildWhatsAppUrl(this.cart.items(), totals, user ? { name: user.name, email: user.email } : undefined);
    try {
      await this.orders.createOrder('whatsapp', this.cart.items(), totals, {
        userId: user?.id,
        name: user?.name ?? 'Invitado',
        email: user?.email,
      });
    } catch {
      // Order logging is best-effort; the WhatsApp message must still be sent.
    }
    window.open(url, '_blank');
    this.cart.clear();
    this.cart.close();
  }
}
