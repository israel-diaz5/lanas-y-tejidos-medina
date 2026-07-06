import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="mt-20 bg-verde-700 text-crema">
      <div class="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div class="flex items-center gap-2">
            <img src="assets/img/logo.png" alt="Lanas Medina" class="h-10 w-10 rounded-full object-cover" />
            <span class="font-serif text-lg font-bold">Lanas Medina</span>
          </div>
          <p class="mt-4 text-sm leading-relaxed text-crema/80">
            Fibras y materiales seleccionados para proyectos de tejido, crochet y elaboración textil.
          </p>
          <div class="mt-4 flex gap-2">
            <a href="https://www.instagram.com/" target="_blank" rel="noopener" class="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold hover:bg-rosa-400">IG</a>
            <a href="https://www.facebook.com/share/1HHPWqqT6D/" target="_blank" rel="noopener" class="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold hover:bg-rosa-400">FB</a>
            <a href="https://wa.me/51901044338" target="_blank" rel="noopener" class="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold hover:bg-rosa-400">WA</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener" class="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold hover:bg-rosa-400">TT</a>
          </div>
        </div>

        <div>
          <h3 class="mb-3 font-serif text-base font-semibold">Comunidad</h3>
          <ul class="space-y-2 text-sm text-crema/80">
            <li><a routerLink="/colecciones" class="hover:text-white">Club de Tejido</a></li>
            <li><a routerLink="/colecciones" class="hover:text-white">Patrones Gratuitos</a></li>
            <li><a routerLink="/productos" class="hover:text-white">Guía de Grosores</a></li>
          </ul>
        </div>

        <div>
          <h3 class="mb-3 font-serif text-base font-semibold">Soporte</h3>
          <ul class="space-y-2 text-sm text-crema/80">
            <li><a routerLink="/contacto" class="hover:text-white">Envíos a Domicilio</a></li>
            <li><a routerLink="/contacto" class="hover:text-white">Preguntas Frecuentes</a></li>
            <li><a routerLink="/login" class="hover:text-white">Mi cuenta</a></li>
          </ul>
        </div>

        <div>
          <h3 class="mb-3 font-serif text-base font-semibold">Contacto</h3>
          <ul class="space-y-2 text-sm text-crema/80">
            <li><a href="mailto:contacto@lanasmedina.com" class="hover:text-white">contacto&#64;lanasmedina.com</a></li>
            <li><a href="https://wa.me/51901044338" target="_blank" rel="noopener" class="hover:text-white">WhatsApp Medina</a></li>
            <li>Av. Las Tejedoras 123, Lima</li>
          </ul>
        </div>
      </div>
      <div class="border-t border-white/10 py-5 text-center text-xs text-crema/70">
        &copy; {{ year }} Lanas y Tejidos Medina. Todos los derechos reservados.
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
