import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { CatalogService } from '../../core/services/catalog.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

type Tab = 'orders' | 'wishlist' | 'addresses' | 'profile';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, RouterLink],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-12">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="font-serif text-4xl font-bold text-verde-800">Hola, {{ auth.user()!.name }}</h1>
          <p class="text-grisTexto">Gestiona tus pedidos, favoritos y direcciones.</p>
        </div>
        <span class="chip bg-verde-100 text-verde-700">Cliente</span>
      </div>

      <div class="mt-8 flex flex-wrap gap-2 border-b border-verde-100">
        @for (t of tabs; track t.id) {
          <button type="button" (click)="tab.set(t.id)" [class]="tabClass(t.id)">{{ t.label }}</button>
        }
      </div>

      <div class="mt-8">
        @switch (tab()) {
          @case ('orders') {
            @if (orders().length === 0) {
              <div class="card-surface p-10 text-center">
                <p class="text-5xl">📦</p>
                <p class="mt-3 font-semibold text-verde-700">Aún no tienes pedidos</p>
                <a routerLink="/productos" class="btn-primary mt-4">Explorar catálogo</a>
              </div>
            } @else {
              <div class="space-y-4">
                @for (o of orders(); track o.id) {
                  <div class="card-surface p-5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p class="font-semibold text-verde-700">{{ o.id }}</p>
                        <p class="text-xs text-grisTexto">{{ o.createdAt | date: 'medium' }} · {{ o.channel === 'gateway' ? 'Pago en línea' : 'WhatsApp' }}</p>
                      </div>
                      <span class="chip" [class]="statusClass(o.status)">{{ o.status }}</span>
                    </div>
                    <ul class="mt-3 divide-y divide-verde-50 text-sm">
                      @for (i of o.items; track i.productId + '-' + i.tipo) {
                        <li class="flex justify-between py-1.5">
                          <span class="text-grisTexto">{{ i.nombre }} <span class="capitalize">({{ i.tipo }})</span> × {{ i.cantidad }}</span>
                          <span class="font-medium">{{ i.precio * i.cantidad | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</span>
                        </li>
                      }
                    </ul>
                    <div class="mt-3 flex justify-end border-t border-verde-100 pt-3 text-sm font-bold text-verde-700">
                      Total:&nbsp;<span class="text-rosa-600">{{ o.total | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</span>
                    </div>
                  </div>
                }
              </div>
            }
          }

          @case ('wishlist') {
            @if (wishlistProducts().length === 0) {
              <div class="card-surface p-10 text-center">
                <p class="text-5xl">♡</p>
                <p class="mt-3 font-semibold text-verde-700">Tu lista de favoritos está vacía</p>
                <a routerLink="/productos" class="btn-primary mt-4">Descubrir productos</a>
              </div>
            } @else {
              <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                @for (p of wishlistProducts(); track p.id) {
                  <div class="card-surface flex items-center gap-3 p-3">
                    <a [routerLink]="['/productos', p.id]"><img [src]="p.imagen" [alt]="p.nombre" class="h-16 w-16 rounded-xl object-cover" /></a>
                    <div class="flex-1">
                      <a [routerLink]="['/productos', p.id]" class="font-semibold text-verde-700 hover:text-rosa-600">{{ p.nombre }}</a>
                      <p class="text-sm text-rosa-600">{{ p.unidad | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</p>
                    </div>
                    <div class="flex flex-col gap-1">
                      <button type="button" (click)="addFav(p.id)" class="btn-primary px-2 py-1 text-xs">+ Carrito</button>
                      <button type="button" (click)="removeFav(p.id)" class="btn-ghost px-2 py-1 text-xs">Quitar</button>
                    </div>
                  </div>
                }
              </div>
            }
          }

          @case ('addresses') {
            <div class="grid gap-6 lg:grid-cols-2">
              <div>
                @if (auth.user()!.addresses.length === 0) {
                  <div class="card-surface p-8 text-center text-grisTexto">No tienes direcciones guardadas.</div>
                } @else {
                  <div class="space-y-3">
                    @for (a of auth.user()!.addresses; track a.id) {
                      <div class="card-surface flex items-start justify-between p-4">
                        <div>
                          <p class="font-semibold text-verde-700">{{ a.label }}</p>
                          <p class="text-sm text-grisTexto">{{ a.line1 }}, {{ a.city }}</p>
                          @if (a.reference) { <p class="text-xs text-grisTexto">Ref: {{ a.reference }}</p> }
                          @if (a.phone) { <p class="text-xs text-grisTexto">Tel: {{ a.phone }}</p> }
                        </div>
                        <button type="button" (click)="removeAddress(a.id)" class="text-rosa-500 hover:text-rosa-700">Eliminar</button>
                      </div>
                    }
                  </div>
                }
              </div>
              <div class="card-surface p-6">
                <h3 class="font-serif text-lg font-bold text-verde-700">Agregar dirección</h3>
                <form [formGroup]="addressForm" (ngSubmit)="addAddress()" class="mt-4 space-y-3">
                  <input formControlName="label" class="field" placeholder="Etiqueta (Casa, Trabajo)" />
                  <input formControlName="line1" class="field" placeholder="Dirección" />
                  <input formControlName="city" class="field" placeholder="Ciudad" />
                  <input formControlName="reference" class="field" placeholder="Referencia (opcional)" />
                  <input formControlName="phone" class="field" placeholder="Teléfono (opcional)" />
                  <button type="submit" class="btn-primary w-full" [disabled]="addressForm.invalid">Guardar dirección</button>
                </form>
              </div>
            </div>
          }

          @case ('profile') {
            <div class="card-surface max-w-md p-6">
              <h3 class="font-serif text-lg font-bold text-verde-700">Datos de la cuenta</h3>
              <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="mt-4 space-y-3">
                <div>
                  <label class="label" for="pname">Nombre</label>
                  <input id="pname" formControlName="name" class="field" />
                </div>
                <div>
                  <label class="label" for="pemail">Correo</label>
                  <input id="pemail" [value]="auth.user()!.email" class="field bg-crema" disabled />
                </div>
                <button type="submit" class="btn-primary" [disabled]="profileForm.invalid">Guardar cambios</button>
              </form>
            </div>
          }
        }
      </div>
    </section>
  `,
})
export class ClientDashboardComponent {
  readonly auth = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly catalog = inject(CatalogService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly tab = signal<Tab>('orders');
  readonly orders = signal(this.orderService.myOrders());

  readonly tabs: { id: Tab; label: string }[] = [
    { id: 'orders', label: 'Mis pedidos' },
    { id: 'wishlist', label: 'Favoritos' },
    { id: 'addresses', label: 'Direcciones' },
    { id: 'profile', label: 'Perfil' },
  ];

  readonly wishlistProducts = computed(() =>
    this.catalog.products().filter((p) => this.auth.wishlist().includes(p.id)),
  );

  readonly addressForm = this.fb.nonNullable.group({
    label: ['', [Validators.required]],
    line1: ['', [Validators.required]],
    city: ['', [Validators.required]],
    reference: [''],
    phone: [''],
  });

  readonly profileForm = this.fb.nonNullable.group({
    name: [this.auth.user()!.name, [Validators.required, Validators.minLength(2)]],
  });

  constructor() {
    void this.catalog.load();
  }

  tabClass(id: Tab): string {
    return this.tab() === id
      ? '-mb-px border-b-2 border-rosa-500 px-4 py-2 text-sm font-semibold text-rosa-600'
      : 'px-4 py-2 text-sm font-medium text-grisTexto hover:text-verde-700';
  }

  statusClass(status: string): string {
    switch (status) {
      case 'confirmado':
        return 'bg-verde-100 text-verde-700';
      case 'enviado':
        return 'bg-rosa-100 text-rosa-600';
      case 'entregado':
        return 'bg-verde-500 text-white';
      default:
        return 'bg-crema text-grisTexto';
    }
  }

  addAddress(): void {
    if (this.addressForm.invalid) return;
    this.auth.addAddress(this.addressForm.getRawValue());
    this.addressForm.reset();
    this.toast.success('Dirección guardada.');
  }

  removeAddress(id: string): void {
    this.auth.removeAddress(id);
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.auth.updateProfile(this.profileForm.getRawValue().name);
    this.toast.success('Perfil actualizado.');
  }

  addFav(id: number): void {
    const p = this.catalog.getById(id);
    if (p) {
      this.cart.add(p, 'unidad', 1);
      this.toast.success(`${p.nombre} agregado al carrito`);
    }
  }

  removeFav(id: number): void {
    this.auth.toggleWishlist(id);
  }
}
