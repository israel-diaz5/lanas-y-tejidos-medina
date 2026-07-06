import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="mx-auto flex max-w-md flex-col px-6 py-16">
      <div class="card-surface p-8">
        <h1 class="font-serif text-3xl font-bold text-verde-800">Crea tu cuenta</h1>
        <p class="mt-1 text-sm text-grisTexto">Guarda favoritos, direcciones y sigue tus pedidos.</p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="mt-6 space-y-4" novalidate>
          <div>
            <label class="label" for="name">Nombre completo</label>
            <input id="name" type="text" formControlName="name" class="field" autocomplete="name" />
            @if (invalid('name')) { <p class="mt-1 text-xs text-rosa-600">Ingresa tu nombre (mín. 2 caracteres).</p> }
          </div>
          <div>
            <label class="label" for="email">Correo</label>
            <input id="email" type="email" formControlName="email" class="field" autocomplete="email" />
            @if (invalid('email')) { <p class="mt-1 text-xs text-rosa-600">Ingresa un correo válido.</p> }
          </div>
          <div>
            <label class="label" for="password">Contraseña</label>
            <input id="password" type="password" formControlName="password" class="field" autocomplete="new-password" />
            @if (invalid('password')) { <p class="mt-1 text-xs text-rosa-600">Mínimo 6 caracteres.</p> }
          </div>
          <div>
            <label class="label" for="confirm">Repetir contraseña</label>
            <input id="confirm" type="password" formControlName="confirm" class="field" autocomplete="new-password" />
            @if (form.errors?.['mismatch'] && form.get('confirm')?.touched) {
              <p class="mt-1 text-xs text-rosa-600">Las contraseñas no coinciden.</p>
            }
          </div>
          @if (error()) { <p class="rounded-lg bg-rosa-50 px-3 py-2 text-sm text-rosa-600">{{ error() }}</p> }
          <button type="submit" class="btn-primary w-full">Crear cuenta</button>
        </form>

        <p class="mt-6 text-center text-sm text-grisTexto">
          ¿Ya tienes cuenta? <a routerLink="/login" class="font-semibold text-rosa-600 hover:underline">Ingresar</a>
        </p>
      </div>
    </section>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', [Validators.required]],
    },
    { validators: [matchPasswords] },
  );

  invalid(control: string): boolean {
    const c = this.form.get(control);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, password } = this.form.getRawValue();
    const res = this.auth.register(name, email, password);
    if (!res.ok) {
      this.error.set(res.error ?? 'No se pudo crear la cuenta.');
      return;
    }
    this.toast.success(`¡Bienvenida, ${name}!`);
    this.router.navigateByUrl('/dashboard/client');
  }
}

function matchPasswords(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return password === confirm ? null : { mismatch: true };
}
