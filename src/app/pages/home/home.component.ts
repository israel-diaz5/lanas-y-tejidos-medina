import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { ProductCardComponent } from '../../shared/components/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  template: `
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0">
        <img src="assets/img/tienda.jpeg" alt="Tienda Lanas Medina" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-r from-crema via-crema/85 to-crema/30"></div>
      </div>
      <div class="relative mx-auto flex max-w-7xl flex-col items-start gap-6 px-6 py-24 sm:py-32">
        <span class="chip bg-rosa-100 text-rosa-600">Boutique de hilados · Lima</span>
        <h1 class="max-w-2xl font-serif text-4xl font-bold leading-tight text-verde-800 sm:text-6xl">
          Las mejores lanas para <span class="text-rosa-500">tus proyectos</span>
        </h1>
        <p class="max-w-xl text-lg text-grisTexto">
          Calidad, variedad y colores para cada creación. Tejido, crochet y amigurumi con fibras seleccionadas.
        </p>
        <div class="flex flex-wrap gap-3">
          <a routerLink="/productos" class="btn-primary">Ver catálogo</a>
          <a routerLink="/colecciones" class="btn-outline">Explorar colecciones</a>
        </div>
      </div>
    </section>

    <!-- Especialidades -->
    <section class="mx-auto max-w-7xl px-6 py-16">
      <div class="grid gap-6 sm:grid-cols-3">
        @for (f of features; track f.title) {
          <div class="card-surface p-6 transition hover:-translate-y-1 hover:shadow-soft">
            <div class="mb-3 grid h-12 w-12 place-items-center rounded-full bg-rosa-50 text-2xl">{{ f.icon }}</div>
            <h3 class="font-serif text-lg font-semibold text-verde-700">{{ f.title }}</h3>
            <p class="mt-1 text-sm text-grisTexto">{{ f.text }}</p>
          </div>
        }
      </div>
    </section>

    <!-- Destacados -->
    <section class="mx-auto max-w-7xl px-6 py-8">
      <div class="mb-8 flex items-end justify-between">
        <div>
          <h2 class="font-serif text-3xl font-bold text-verde-800">Lanas de alta demanda</h2>
          <p class="mt-1 text-grisTexto">Nuestros hilados más queridos por la comunidad tejedora.</p>
        </div>
        <a routerLink="/productos" class="hidden text-sm font-semibold text-rosa-600 hover:underline sm:inline">Ver todo →</a>
      </div>

      @if (catalog.loading()) {
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          @for (s of [1,2,3,4]; track s) {
            <div class="overflow-hidden rounded-2xl bg-white p-4 shadow-card">
              <div class="skeleton h-52 w-full"></div>
              <div class="skeleton mt-4 h-5 w-2/3"></div>
              <div class="skeleton mt-3 h-10 w-full"></div>
            </div>
          }
        </div>
      } @else {
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          @for (p of featured(); track p.id) {
            <app-product-card [product]="p" />
          }
        </div>
      }
    </section>

    <!-- Colecciones CTA -->
    <section class="mx-auto max-w-7xl px-6 py-16">
      <div class="overflow-hidden rounded-3xl bg-verde-600">
        <div class="grid items-center gap-8 p-10 sm:grid-cols-2 sm:p-14">
          <div class="text-white">
            <h2 class="font-serif text-3xl font-bold">Descubre la selección Medina</h2>
            <p class="mt-3 text-white/85">
              Colecciones de alpaca, merino, algodón y acrílicos, pensadas para cada técnica y temporada.
            </p>
            <a routerLink="/colecciones" class="btn bg-white text-verde-700 hover:bg-crema mt-6">Ver colecciones</a>
          </div>
          <div class="grid grid-cols-3 gap-3">
            <img src="assets/img/silvia.png" alt="" class="h-28 w-full rounded-2xl object-cover" />
            <img src="assets/img/perlita.png" alt="" class="h-28 w-full rounded-2xl object-cover" />
            <img src="assets/img/noreli.png" alt="" class="h-28 w-full rounded-2xl object-cover" />
            <img src="assets/img/rayito.png" alt="" class="col-span-3 h-28 w-full rounded-2xl object-cover" />
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HomeComponent {
  readonly catalog = inject(CatalogService);
  readonly featured = this.catalog.featured;

  readonly features = [
    { icon: '🧶', title: 'Fibras seleccionadas', text: 'Alpaca, merino, algodón y acrílicos de calidad para cada proyecto.' },
    { icon: '🚚', title: 'Envíos a todo el Perú', text: 'Coordina tu pedido por WhatsApp y recíbelo en la puerta de tu casa.' },
    { icon: '💬', title: 'Asesoría personalizada', text: 'Te ayudamos a elegir el grosor y color ideal según tu técnica.' },
  ];
}
