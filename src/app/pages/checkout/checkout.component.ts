import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Order } from '../../core/models/order.model';

type Stage = 'form' | 'processing' | 'success';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink],
  template: `
    <section class="mx-auto max-w-5xl px-6 py-12">
      @if (stage() === 'success' && placed()) {
        <div class="card-surface mx-auto max-w-xl p-10 text-center">
          <div class="mx-auto grid h-20 w-20 place-items-center rounded-full bg-verde-100 text-4xl text-verde-600">✓</div>
          <h1 class="mt-6 font-serif text-3xl font-bold text-verde-800">¡Pago confirmado!</h1>
          <p class="mt-2 text-grisTexto">Tu pedido <span class="font-semibold text-verde-700">{{ placed()!.id }}</span> fue registrado con éxito.</p>
          <div class="mt-6 rounded-2xl bg-crema p-5 text-left text-sm">
            <div class="flex justify-between border-b border-verde-100 pb-2"><span class="text-grisTexto">Total pagado</span><span class="font-bold text-rosa-600">{{ placed()!.total | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</span></div>
            <div class="mt-2 flex justify-between"><span class="text-grisTexto">Artículos</span><span>{{ itemsCount(placed()!) }}</span></div>
            <div class="mt-1 flex justify-between"><span class="text-grisTexto">Envío a</span><span>{{ placed()!.customer.address }}, {{ placed()!.customer.city }}</span></div>
          </div>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <a routerLink="/productos" class="btn-outline">Seguir comprando</a>
            <a routerLink="/dashboard/client" class="btn-primary">Ver mis pedidos</a>
          </div>
        </div>
      } @else if (cart.isEmpty()) {
        <div class="card-surface mx-auto max-w-xl p-10 text-center">
          <p class="text-5xl">🛒</p>
          <h1 class="mt-4 font-serif text-2xl font-bold text-verde-800">Tu carrito está vacío</h1>
          <a routerLink="/productos" class="btn-primary mt-6">Ir al catálogo</a>
        </div>
      } @else {
        <h1 class="font-serif text-4xl font-bold text-verde-800">Finalizar compra</h1>
        <div class="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div class="card-surface p-6 sm:p-8">
            <h2 class="font-serif text-xl font-bold text-verde-700">Datos de envío</h2>
            <form [formGroup]="form" (ngSubmit)="pay()" class="mt-5 grid gap-4 sm:grid-cols-2" novalidate>
              <div class="sm:col-span-2">
                <label class="label" for="name">Nombre completo</label>
                <input id="name" formControlName="name" class="field" />
                @if (invalid('name')) { <p class="mt-1 text-xs text-rosa-600">Requerido.</p> }
              </div>
              <div>
                <label class="label" for="email">Correo</label>
                <input id="email" type="email" formControlName="email" class="field" />
                @if (invalid('email')) { <p class="mt-1 text-xs text-rosa-600">Correo válido.</p> }
              </div>
              <div>
                <label class="label" for="phone">Teléfono</label>
                <input id="phone" formControlName="phone" class="field" />
                @if (invalid('phone')) { <p class="mt-1 text-xs text-rosa-600">Requerido.</p> }
              </div>
              <div class="sm:col-span-2">
                <label class="label" for="address">Dirección</label>
                <input id="address" formControlName="address" class="field" />
                @if (invalid('address')) { <p class="mt-1 text-xs text-rosa-600">Requerido.</p> }
              </div>
              <div>
                <label class="label" for="city">Ciudad</label>
                <input id="city" formControlName="city" class="field" />
                @if (invalid('city')) { <p class="mt-1 text-xs text-rosa-600">Requerido.</p> }
              </div>
              <div>
                <label class="label" for="reference">Referencia (opcional)</label>
                <input id="reference" formControlName="reference" class="field" />
              </div>

              <h2 class="sm:col-span-2 mt-2 font-serif text-xl font-bold text-verde-700">Pago (simulado)</h2>
              <div class="sm:col-span-2">
                <label class="label" for="card">Número de tarjeta</label>
                <input id="card" formControlName="card" class="field" placeholder="4242 4242 4242 4242" inputmode="numeric" />
                @if (invalid('card')) { <p class="mt-1 text-xs text-rosa-600">16 dígitos.</p> }
              </div>
              <div>
                <label class="label" for="exp">Vencimiento</label>
                <input id="exp" formControlName="exp" class="field" placeholder="MM/AA" />
                @if (invalid('exp')) { <p class="mt-1 text-xs text-rosa-600">MM/AA.</p> }
              </div>
              <div>
                <label class="label" for="cvv">CVV</label>
                <input id="cvv" formControlName="cvv" class="field" placeholder="123" inputmode="numeric" />
                @if (invalid('cvv')) { <p class="mt-1 text-xs text-rosa-600">3 dígitos.</p> }
              </div>

              <button type="submit" class="btn-primary sm:col-span-2 mt-2 w-full" [disabled]="stage() === 'processing'">
                @if (stage() === 'processing') { Procesando pago… } @else { Pagar {{ cart.total() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }} }
              </button>
              <p class="sm:col-span-2 text-center text-xs text-grisTexto">Pasarela de pago simulada — no se realiza ningún cargo real.</p>
            </form>
          </div>

          <aside class="card-surface h-fit p-6">
            <h2 class="font-serif text-lg font-bold text-verde-700">Resumen</h2>
            <ul class="mt-4 space-y-3">
              @for (item of cart.items(); track item.productId + '-' + item.tipo) {
                <li class="flex items-center gap-3">
                  <img [src]="item.imagen" [alt]="item.nombre" class="h-12 w-12 rounded-lg object-cover" />
                  <div class="flex-1">
                    <p class="text-sm font-semibold text-verde-700">{{ item.nombre }}</p>
                    <p class="text-xs capitalize text-grisTexto">{{ item.tipo }} × {{ item.cantidad }}</p>
                  </div>
                  <span class="text-sm font-semibold">{{ item.precio * item.cantidad | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</span>
                </li>
              }
            </ul>
            <dl class="mt-5 space-y-1 border-t border-verde-100 pt-4 text-sm">
              <div class="flex justify-between text-grisTexto"><dt>Subtotal</dt><dd>{{ cart.subtotal() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div>
              @if (cart.discount() > 0) { <div class="flex justify-between text-verde-600"><dt>Descuento</dt><dd>−{{ cart.discount() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div> }
              <div class="flex justify-between text-grisTexto"><dt>IGV (18%)</dt><dd>{{ cart.tax() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div>
              <div class="flex justify-between border-t border-verde-100 pt-2 text-base font-bold text-verde-700"><dt>Total</dt><dd class="text-rosa-600">{{ cart.total() | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</dd></div>
            </dl>
          </aside>
        </div>
      }
    </section>
  `,
})
export class CheckoutComponent {
  readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly stage = signal<Stage>('form');
  readonly placed = signal<Order | null>(null);

  private readonly user = this.auth.user();

  readonly form = this.fb.nonNullable.group({
    name: [this.user?.name ?? '', [Validators.required, Validators.minLength(2)]],
    email: [this.user?.email ?? '', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(6)]],
    address: [this.user?.addresses[0]?.line1 ?? '', [Validators.required]],
    city: [this.user?.addresses[0]?.city ?? '', [Validators.required]],
    reference: [''],
    card: ['', [Validators.required, Validators.pattern(/^[0-9 ]{16,19}$/)]],
    exp: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^[0-9]{3,4}$/)]],
  });

  invalid(control: string): boolean {
    const c = this.form.get(control);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  itemsCount(order: Order): number {
    return order.items.reduce((n, i) => n + i.cantidad, 0);
  }

  async pay(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.stage.set('processing');
    const v = this.form.getRawValue();
    // Simulated gateway latency.
    await new Promise((r) => setTimeout(r, 1400));
    try {
      const order = await this.orders.createOrder(
        'gateway',
        this.cart.items(),
        { subtotal: this.cart.subtotal(), tax: this.cart.tax(), discount: this.cart.discount(), total: this.cart.total() },
        {
          userId: this.user?.id,
          name: v.name,
          email: v.email,
          phone: v.phone,
          address: v.reference ? `${v.address} (${v.reference})` : v.address,
          city: v.city,
        },
      );
      this.placed.set(order);
      this.cart.clear();
      this.stage.set('success');
      this.toast.success('Pago procesado correctamente.');
    } catch {
      this.stage.set('form');
      this.toast.error('No se pudo procesar el pedido. Intenta nuevamente.');
    }
  }
}
