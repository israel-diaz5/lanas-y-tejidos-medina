import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CatalogService } from '../../core/services/catalog.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-10">
      <nav class="mb-6 text-sm text-grisTexto">
        <a routerLink="/" class="hover:text-rosa-600">Inicio</a> /
        <a routerLink="/productos" class="hover:text-rosa-600">Productos</a> /
        <span class="text-verde-700">{{ product()?.nombre ?? '...' }}</span>
      </nav>

      @if (catalog.loading()) {
        <div class="grid gap-10 lg:grid-cols-2">
          <div class="skeleton aspect-square w-full rounded-3xl"></div>
          <div class="space-y-4">
            <div class="skeleton h-8 w-2/3"></div>
            <div class="skeleton h-24 w-full"></div>
            <div class="skeleton h-16 w-full"></div>
          </div>
        </div>
      } @else if (!product()) {
        <div class="rounded-3xl bg-white py-20 text-center shadow-card">
          <p class="text-5xl">🔎</p>
          <p class="mt-4 text-lg font-semibold text-verde-700">Producto no encontrado</p>
          <a routerLink="/productos" class="btn-primary mt-4">Volver al catálogo</a>
        </div>
      } @else {
        <div class="grid gap-10 lg:grid-cols-2">
          <div
            class="group relative overflow-hidden rounded-3xl bg-white shadow-card"
            (mousemove)="onZoom($event)"
            (mouseleave)="resetZoom()"
          >
            <img
              [src]="product()!.imagen"
              [alt]="product()!.nombre"
              (error)="onImgError($event)"
              class="aspect-square w-full origin-center object-cover transition-transform duration-200"
              [style.transform]="zoomStyle()"
            />
            <span class="chip absolute left-4 top-4 bg-white/90 text-verde-700">{{ product()!.categoria }}</span>
            <span class="absolute bottom-4 right-4 rounded-full bg-black/50 px-3 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">🔍 Pasa el cursor para ampliar</span>
          </div>

          <div>
            <h1 class="font-serif text-4xl font-bold text-verde-800">{{ product()!.nombre }}</h1>
            @if (product()!.stock !== undefined) {
              <p class="mt-2 text-sm font-medium" [class]="product()!.stock! > 0 ? 'text-verde-600' : 'text-rosa-600'">
                {{ product()!.stock! > 0 ? 'En stock · ' + product()!.stock + ' disponibles' : 'Agotado' }}
              </p>
            }
            <p class="mt-4 leading-relaxed text-grisTexto">{{ product()!.descripcion }}</p>

            <div class="mt-6 grid grid-cols-2 gap-3">
              <div class="rounded-2xl bg-crema p-4 text-center">
                <p class="text-xs uppercase tracking-wide text-grisTexto">Precio unidad</p>
                <p class="text-2xl font-bold text-verde-700">{{ product()!.unidad | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</p>
              </div>
              <div class="rounded-2xl bg-rosa-50 p-4 text-center">
                <p class="text-xs uppercase tracking-wide text-rosa-500">Precio paquete</p>
                <p class="text-2xl font-bold text-rosa-600">{{ product()!.paquete | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</p>
              </div>
            </div>

            <div class="mt-6 flex items-center gap-4">
              <span class="text-sm font-medium text-verde-700">Cantidad</span>
              <div class="inline-flex items-center rounded-full border border-verde-200 bg-white">
                <button type="button" (click)="dec()" class="grid h-10 w-10 place-items-center rounded-full text-verde-700 hover:bg-rosa-50">−</button>
                <span class="w-10 text-center font-semibold">{{ qty() }}</span>
                <button type="button" (click)="inc()" class="grid h-10 w-10 place-items-center rounded-full text-verde-700 hover:bg-rosa-50">+</button>
              </div>
            </div>

            <div class="mt-6 flex flex-wrap gap-3">
              <button type="button" (click)="add('unidad')" class="btn-outline">Agregar por unidad</button>
              <button type="button" (click)="add('paquete')" class="btn-primary">Agregar paquete</button>
              <button type="button" (click)="toggleWishlist()" class="btn-ghost" [class.text-rosa-600]="wished()">
                {{ wished() ? '♥ En favoritos' : '♡ Favorito' }}
              </button>
            </div>

            @if (product()!.recomendaciones) {
              <div class="mt-8 rounded-2xl border border-verde-100 bg-white p-5">
                <h3 class="font-serif text-lg font-semibold text-verde-700">Recomendaciones de uso</h3>
                <p class="mt-2 text-sm text-grisTexto">{{ product()!.recomendaciones }}</p>
              </div>
            }
          </div>
        </div>

        @if (related().length) {
          <div class="mt-16">
            <h2 class="font-serif text-2xl font-bold text-verde-800">También te puede gustar</h2>
            <div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              @for (r of related(); track r.id) {
                <a [routerLink]="['/productos', r.id]" class="group overflow-hidden rounded-2xl bg-white shadow-card">
                  <img [src]="r.imagen" [alt]="r.nombre" (error)="onImgError($event)" class="h-36 w-full object-cover transition group-hover:scale-105" />
                  <p class="p-3 text-sm font-semibold text-verde-700">{{ r.nombre }}</p>
                </a>
              }
            </div>
          </div>
        }
      }
    </section>
  `,
})
export class ProductDetailComponent {
  readonly catalog = inject(CatalogService);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly id = signal<number>(0);
  readonly qty = signal(1);
  readonly zoomStyle = signal('scale(1)');

  readonly product = computed(() => this.catalog.getById(this.id()));
  readonly related = computed(() =>
    this.catalog
      .products()
      .filter((p) => p.categoria === this.product()?.categoria && p.id !== this.id())
      .slice(0, 4),
  );

  constructor() {
    void this.catalog.load();
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.id.set(Number(params.get('id')));
      this.qty.set(1);
    });
  }

  wished(): boolean {
    return this.auth.isWishlisted(this.id());
  }

  inc(): void {
    this.qty.update((q) => q + 1);
  }
  dec(): void {
    this.qty.update((q) => Math.max(1, q - 1));
  }

  add(tipo: 'unidad' | 'paquete'): void {
    const p = this.product();
    if (!p) return;
    this.cart.add(p, tipo, this.qty());
    this.toast.success(`${this.qty()} × ${p.nombre} (${tipo}) agregado`);
    this.cart.open();
  }

  toggleWishlist(): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Inicia sesión para guardar favoritos.');
      return;
    }
    this.auth.toggleWishlist(this.id());
  }

  onZoom(event: MouseEvent): void {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const img = el.querySelector('img');
    if (img) img.style.transformOrigin = `${x}% ${y}%`;
    this.zoomStyle.set('scale(1.8)');
  }

  resetZoom(): void {
    this.zoomStyle.set('scale(1)');
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = 'assets/img/logo.png';
  }
}
