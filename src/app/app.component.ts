import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar.component';
import { FooterComponent } from './shared/components/footer.component';
import { CartDrawerComponent } from './shared/components/cart-drawer.component';
import { ToastHostComponent } from './shared/components/toast-host.component';
import { CatalogService } from './core/services/catalog.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CartDrawerComponent, ToastHostComponent],
  template: `
    <app-navbar />
    <main class="min-h-[70vh]">
      <router-outlet />
    </main>
    <app-footer />
    <app-cart-drawer />
    <app-toast-host />

    <a
      href="https://wa.me/51901044338"
      target="_blank"
      rel="noopener"
      class="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-soft transition hover:scale-110"
      aria-label="WhatsApp"
    >
      <svg class="h-7 w-7" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2m5.8 14.06c-.24.68-1.42 1.32-1.96 1.36-.5.04-.5.4-3.16-.66-2.66-1.06-4.34-3.78-4.48-3.96-.12-.18-1.06-1.42-1.06-2.7s.66-1.92.9-2.18c.24-.26.52-.32.7-.32h.5c.16 0 .38-.06.6.46.24.56.8 1.94.86 2.08.06.14.1.3.02.48-.34.68-.7.66-.44 1.12.94 1.62 1.9 2.18 3.4 2.92.26.12.4.1.56-.06.16-.18.64-.74.82-1 .18-.24.36-.2.6-.12.24.1 1.58.74 1.84.88.26.14.44.2.5.32.06.12.06.66-.18 1.34"></path></svg>
    </a>
  `,
})
export class AppComponent implements OnInit {
  private readonly catalog = inject(CatalogService);

  ngOnInit(): void {
    void this.catalog.load();
  }
}
