import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-2">
      <div>
        <h1 class="font-serif text-4xl font-bold text-verde-800">Hablemos de tu próximo tejido</h1>
        <p class="mt-3 text-grisTexto">
          Escríbenos para pedidos al por mayor, asesoría de materiales o coordinar tu envío. Te respondemos por WhatsApp o correo.
        </p>

        <div class="mt-8 space-y-4">
          <a href="https://wa.me/51901044338" target="_blank" rel="noopener" class="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card hover:shadow-soft">
            <span class="grid h-11 w-11 place-items-center rounded-full bg-[#25D366]/10 text-xl">💬</span>
            <div><p class="font-semibold text-verde-700">WhatsApp</p><p class="text-sm text-grisTexto">+51 901 044 338</p></div>
          </a>
          <a href="mailto:contacto@lanasmedina.com" class="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card hover:shadow-soft">
            <span class="grid h-11 w-11 place-items-center rounded-full bg-rosa-50 text-xl">✉️</span>
            <div><p class="font-semibold text-verde-700">Correo</p><p class="text-sm text-grisTexto">contacto&#64;lanasmedina.com</p></div>
          </a>
          <div class="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card">
            <span class="grid h-11 w-11 place-items-center rounded-full bg-verde-100 text-xl">📍</span>
            <div><p class="font-semibold text-verde-700">Tienda</p><p class="text-sm text-grisTexto">Av. Las Tejedoras 123, Lima</p></div>
          </div>
        </div>
      </div>

      <div class="card-surface p-6 sm:p-8">
        <h2 class="font-serif text-2xl font-bold text-verde-700">Envíanos un mensaje</h2>
        <form [formGroup]="form" (ngSubmit)="submit()" class="mt-6 space-y-4" novalidate>
          <div>
            <label class="label" for="name">Nombre</label>
            <input id="name" type="text" formControlName="name" class="field" />
            @if (invalid('name')) { <p class="mt-1 text-xs text-rosa-600">Ingresa tu nombre (mín. 2 caracteres).</p> }
          </div>
          <div>
            <label class="label" for="email">Correo</label>
            <input id="email" type="email" formControlName="email" class="field" />
            @if (invalid('email')) { <p class="mt-1 text-xs text-rosa-600">Ingresa un correo válido.</p> }
          </div>
          <div>
            <label class="label" for="phone">Teléfono (opcional)</label>
            <input id="phone" type="tel" formControlName="phone" class="field" />
          </div>
          <div>
            <label class="label" for="message">Mensaje</label>
            <textarea id="message" rows="4" formControlName="message" class="field resize-none"></textarea>
            @if (invalid('message')) { <p class="mt-1 text-xs text-rosa-600">Cuéntanos un poco más (mín. 10 caracteres).</p> }
          </div>
          <button type="submit" class="btn-primary w-full" [disabled]="sending()">
            {{ sending() ? 'Enviando...' : 'Enviar mensaje' }}
          </button>
        </form>
      </div>
    </section>
  `,
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly orders = inject(OrderService);
  private readonly toast = inject(ToastService);

  readonly sending = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  invalid(control: string): boolean {
    const c = this.form.get(control);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.sending.set(true);
    try {
      const v = this.form.getRawValue();
      await this.orders.logContact({ name: v.name, email: v.email, phone: v.phone, message: v.message });
      this.toast.success(`¡Gracias, ${v.name}! Hemos recibido tu mensaje.`);
      this.form.reset();
    } catch {
      this.toast.error('No se pudo enviar el mensaje. Intenta nuevamente.');
    } finally {
      this.sending.set(false);
    }
  }
}
