import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';

interface Collection {
  title: string;
  text: string;
  image: string;
  wide?: boolean;
  category?: string;
}

@Component({
  selector: 'app-collections',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="bg-verde-600 py-16 text-white">
      <div class="mx-auto max-w-7xl px-6">
        <nav class="mb-3 text-sm text-white/70"><a routerLink="/" class="hover:text-white">Inicio</a> / Colecciones</nav>
        <h1 class="font-serif text-4xl font-bold sm:text-5xl">Nuestras colecciones</h1>
        <p class="mt-3 max-w-2xl text-white/85">
          Colecciones de lana de líneas reconocidas, pensadas para cada técnica, temporada y aplicación textil.
        </p>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-6 py-14">
      <div class="grid auto-rows-[16rem] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        @for (c of collections; track c.title) {
          <article
            class="group relative overflow-hidden rounded-3xl shadow-card"
            [class.sm:col-span-2]="c.wide"
          >
            <img [src]="c.image" [alt]="c.title" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            <div class="absolute inset-0 bg-gradient-to-t from-verde-800/85 via-verde-800/20 to-transparent"></div>
            <div class="absolute bottom-0 p-6 text-white">
              <h3 class="font-serif text-2xl font-bold">{{ c.title }}</h3>
              <p class="mt-1 max-w-md text-sm text-white/85">{{ c.text }}</p>
              <a [routerLink]="['/productos']" [queryParams]="c.category ? { categoria: c.category } : {}" class="btn bg-white/90 text-verde-700 hover:bg-white mt-4 text-xs">Ver productos</a>
            </div>
          </article>
        }
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-6 pb-16">
      <div class="rounded-3xl bg-rosa-100 p-10 text-center sm:p-14">
        <h2 class="font-serif text-3xl font-bold text-verde-800">Categorías disponibles</h2>
        <p class="mt-2 text-grisTexto">Filtra el catálogo por el tipo de fibra o uso que buscas.</p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          @for (cat of catalog.categories(); track cat) {
            <a [routerLink]="['/productos']" [queryParams]="{ categoria: cat }" class="chip bg-white px-4 py-2 text-sm text-verde-700 shadow-card hover:bg-verde-500 hover:text-white">{{ cat }}</a>
          }
        </div>
      </div>
    </section>
  `,
})
export class CollectionsComponent {
  readonly catalog = inject(CatalogService);

  readonly collections: Collection[] = [
    { title: 'Alpaca Andina', text: 'Calidez natural de los Andes, suave y ligera.', image: 'assets/img/silvia.png', wide: true, category: 'Clásicas' },
    { title: 'Merino Esencial', text: 'Elasticidad y tacto sedoso premium.', image: 'assets/img/perlita.png', category: 'Clásicas' },
    { title: 'Algodón Amigurumi', text: 'Ideal para amigurumi y prendas de verano.', image: 'assets/img/rayito.png', category: 'Amigurumi' },
    { title: 'Línea Bebés', text: 'Fibras suaves e hipoalergénicas para los más pequeños.', image: 'assets/img/noreli.png', category: 'Bebés' },
    { title: 'Hilos & Detalles', text: 'Hilos finos y resistentes para terminaciones.', image: 'assets/img/perlita.png', wide: true, category: 'Hilos' },
  ];
}
