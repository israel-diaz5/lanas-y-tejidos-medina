import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductCardComponent } from '../../shared/components/product-card.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [ProductCardComponent],
  template: `
    <section class="bg-white">
      <div class="mx-auto max-w-7xl px-6 py-12">
        <h1 class="font-serif text-4xl font-bold text-verde-800">Catálogo completo</h1>
        <p class="mt-2 text-grisTexto">Explora nuestros hilados y filtra por categoría o nombre.</p>

        <div class="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div class="relative w-full max-w-md">
            <svg class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-verde-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input
              type="search"
              [value]="query()"
              (input)="onSearch($event)"
              placeholder="Buscar producto..."
              class="field pl-10"
            />
          </div>

          <div class="flex flex-wrap gap-2">
            <button type="button" (click)="setCategory('Todos')" [class]="chipClass('Todos')">Todos</button>
            @for (cat of catalog.categories(); track cat) {
              <button type="button" (click)="setCategory(cat)" [class]="chipClass(cat)">{{ cat }}</button>
            }
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-6 py-10">
      @if (catalog.loading()) {
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          @for (s of skeletons; track s) {
            <div class="overflow-hidden rounded-2xl bg-white p-4 shadow-card">
              <div class="skeleton h-52 w-full"></div>
              <div class="skeleton mt-4 h-5 w-2/3"></div>
              <div class="skeleton mt-3 h-12 w-full"></div>
              <div class="skeleton mt-3 h-9 w-full"></div>
            </div>
          }
        </div>
      } @else if (filtered().length === 0) {
        <div class="rounded-3xl bg-white py-20 text-center shadow-card">
          <p class="text-5xl">🧵</p>
          <p class="mt-4 text-lg font-semibold text-verde-700">No encontramos productos</p>
          <p class="text-grisTexto">Prueba con otro término o categoría.</p>
        </div>
      } @else {
        <div class="mb-4 text-sm text-grisTexto">{{ filtered().length }} producto(s)</div>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          @for (p of filtered(); track p.id) {
            <app-product-card [product]="p" />
          }
        </div>
      }
    </section>
  `,
})
export class CatalogComponent {
  readonly catalog = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly query = signal('');
  readonly category = signal('Todos');
  readonly skeletons = [1, 2, 3, 4, 5, 6, 7, 8];

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.category.set(params.get('categoria') ?? 'Todos');
    });
  }

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.category();
    return this.catalog.products().filter((p) => {
      const matchesCat = cat === 'Todos' ? true : p.categoria === cat;
      const matchesQuery = !q || p.nombre.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  });

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  setCategory(cat: string): void {
    this.category.set(cat);
  }

  chipClass(cat: string): string {
    const active = this.category() === cat;
    return active
      ? 'chip bg-verde-500 px-4 py-2 text-sm text-white'
      : 'chip bg-white px-4 py-2 text-sm text-verde-700 shadow-card hover:bg-rosa-50';
  }
}
