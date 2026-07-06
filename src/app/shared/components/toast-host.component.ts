import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  template: `
    <div class="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4">
      @for (t of toast.toasts(); track t.id) {
        <div
          class="pointer-events-auto flex animate-fade-in items-start gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-soft"
          [class]="styles(t.kind)"
        >
          <span class="mt-0.5">
            @switch (t.kind) {
              @case ('success') { ✓ }
              @case ('error') { ✕ }
              @default { ℹ }
            }
          </span>
          <span class="flex-1">{{ t.message }}</span>
          <button type="button" (click)="toast.dismiss(t.id)" class="opacity-70 hover:opacity-100">✕</button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  readonly toast = inject(ToastService);

  styles(kind: string): string {
    switch (kind) {
      case 'success':
        return 'bg-verde-500 text-white';
      case 'error':
        return 'bg-rosa-600 text-white';
      default:
        return 'bg-white text-verde-700 border border-verde-100';
    }
  }
}
