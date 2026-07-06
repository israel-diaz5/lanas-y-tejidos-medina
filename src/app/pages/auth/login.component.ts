import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="mx-auto flex max-w-md flex-col px-6 py-16">
      <div class="card-surface p-8">
        <h1 class="font-serif text-3xl font-bold text-verde-800">Bienvenida de vuelta</h1>
        <p class="mt-1 text-sm text-grisTexto">Ingresa a tu cuenta para ver tus pedidos y favoritos.</p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="mt-6 space-y-4" novalidate>
          <div>
            <label class="label" for="email">Correo</label>
            <input id="email" type="email" formControlName="email" class="field" autocomplete="email" />
            @if (invalid('email')) { <p class="mt-1 text-xs text-rosa-600">Ingresa un correo válido.</p> }
          </div>
          <div>
            <label class="label" for="password">Contraseña</label>
            <input id="password" type="password" formControlName="password" class="field" autocomplete="current-password" />
            @if (invalid('password')) { <p class="mt-1 text-xs text-rosa-600">Ingresa tu contraseña.</p> }
          </div>
          @if (error()) { <p class="rounded-lg bg-rosa-50 px-3 py-2 text-sm text-rosa-600">{{ error() }}</p> }
          <button type="submit" class="btn-primary w-full">Ingresar</button>
        </form>

        <p class="mt-6 text-center text-sm text-grisTexto">
          ¿No tienes cuenta? <a routerLink="/registro" class="font-semibold text-rosa-600 hover:underline">Crear cuenta</a>
        </p>

        <div class="mt-6 rounded-xl border border-verde-100 bg-crema p-3 text-xs text-grisTexto">
          <p class="font-semibold text-verde-700">Cuenta demo de administrador</p>
          <p>admin&#64;lanasmedina.com · admin123</p>
        </div>
      </div>
    </section>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  invalid(control: string): boolean {
    const c = this.form.get(control);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    const res = this.auth.login(email, password);
    if (!res.ok) {
      this.error.set(res.error ?? 'No se pudo iniciar sesión.');
      return;
    }
    this.toast.success(`¡Hola, ${this.auth.user()!.name}!`);
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    const fallback = this.auth.isAdmin() ? '/dashboard/admin' : '/dashboard/client';
    this.router.navigateByUrl(redirect ?? fallback);
  }
}
