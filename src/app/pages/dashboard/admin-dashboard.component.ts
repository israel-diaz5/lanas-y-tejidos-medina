import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogService } from '../../core/services/catalog.service';
import { OrderService } from '../../core/services/order.service';
import { GithubDbService } from '../../core/services/github-db.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { Product } from '../../core/models/product.model';
import { Order, ContactMessage } from '../../core/models/order.model';

type Tab = 'products' | 'orders' | 'contacts' | 'settings';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe],
  template: `
    <section class="mx-auto max-w-7xl px-6 py-12">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="font-serif text-4xl font-bold text-verde-800">Panel de administración</h1>
          <p class="text-grisTexto">Gestiona inventario, pedidos y la conexión con GitHub.</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="chip" [class]="db.mode() === 'live' ? 'bg-verde-500 text-white' : 'bg-rosa-100 text-rosa-600'">
            {{ db.mode() === 'live' ? '● GitHub conectado' : '○ Modo local' }}
          </span>
          <span class="chip bg-verde-100 text-verde-700">{{ auth.user()!.name }}</span>
        </div>
      </div>

      <div class="mt-8 flex flex-wrap gap-2 border-b border-verde-100">
        @for (t of tabs; track t.id) {
          <button type="button" (click)="tab.set(t.id)" [class]="tabClass(t.id)">{{ t.label }}</button>
        }
      </div>

      <div class="mt-8">
        @switch (tab()) {
          @case ('products') {
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div class="grid grid-cols-2 gap-3 sm:flex">
                <div class="card-surface px-4 py-2 text-center"><p class="text-2xl font-bold text-verde-700">{{ catalog.products().length }}</p><p class="text-xs text-grisTexto">Productos</p></div>
                <div class="card-surface px-4 py-2 text-center"><p class="text-2xl font-bold text-rosa-600">{{ catalog.categories().length }}</p><p class="text-xs text-grisTexto">Categorías</p></div>
              </div>
              <button type="button" (click)="openCreate()" class="btn-primary">+ Nuevo producto</button>
            </div>

            @if (catalog.loading()) {
              <div class="space-y-2">
                @for (s of [1,2,3,4]; track s) { <div class="skeleton h-14 w-full"></div> }
              </div>
            } @else {
              <div class="card-surface overflow-x-auto">
                <table class="w-full min-w-[720px] text-left text-sm">
                  <thead class="border-b border-verde-100 text-xs uppercase tracking-wide text-grisTexto">
                    <tr>
                      <th class="px-4 py-3">Producto</th>
                      <th class="px-4 py-3">Categoría</th>
                      <th class="px-4 py-3 text-right">Unidad</th>
                      <th class="px-4 py-3 text-right">Paquete</th>
                      <th class="px-4 py-3 text-right">Stock</th>
                      <th class="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-verde-50">
                    @for (p of catalog.products(); track p.id) {
                      <tr class="hover:bg-crema">
                        <td class="px-4 py-3">
                          <div class="flex items-center gap-3">
                            <img [src]="p.imagen" [alt]="p.nombre" (error)="onImgError($event)" class="h-10 w-10 rounded-lg object-cover" />
                            <span class="font-medium text-verde-700">{{ p.nombre }}</span>
                          </div>
                        </td>
                        <td class="px-4 py-3"><span class="chip bg-verde-100 text-verde-700">{{ p.categoria }}</span></td>
                        <td class="px-4 py-3 text-right">{{ p.unidad | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</td>
                        <td class="px-4 py-3 text-right">{{ p.paquete | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</td>
                        <td class="px-4 py-3 text-right">{{ p.stock ?? '—' }}</td>
                        <td class="px-4 py-3">
                          <div class="flex justify-end gap-2">
                            <button type="button" (click)="openEdit(p)" class="rounded-lg px-2 py-1 text-xs font-semibold text-verde-700 hover:bg-verde-100">Editar</button>
                            <button type="button" (click)="confirmDelete(p)" class="rounded-lg px-2 py-1 text-xs font-semibold text-rosa-600 hover:bg-rosa-50">Eliminar</button>
                          </div>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          }

          @case ('orders') {
            <div class="mb-4 flex items-center justify-between">
              <h2 class="font-serif text-xl font-bold text-verde-700">Registro de pedidos</h2>
              <button type="button" (click)="loadLog()" class="btn-outline text-xs">Actualizar</button>
            </div>
            @if (loadingLog()) {
              <div class="space-y-2">@for (s of [1,2,3]; track s) { <div class="skeleton h-20 w-full"></div> }</div>
            } @else if (allOrders().length === 0) {
              <div class="card-surface p-10 text-center text-grisTexto">Aún no hay pedidos registrados.</div>
            } @else {
              <div class="space-y-3">
                @for (o of allOrders(); track o.id) {
                  <div class="card-surface p-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p class="font-semibold text-verde-700">{{ o.id }} · {{ o.customer.name }}</p>
                        <p class="text-xs text-grisTexto">{{ o.createdAt | date: 'medium' }} · {{ o.channel === 'gateway' ? 'Pago en línea' : 'WhatsApp' }}</p>
                      </div>
                      <div class="text-right">
                        <p class="font-bold text-rosa-600">{{ o.total | currency: 'PEN' : 'S/. ' : '1.2-2' : 'es-PE' }}</p>
                        <span class="chip bg-crema text-grisTexto">{{ o.status }}</span>
                      </div>
                    </div>
                    <p class="mt-2 text-xs text-grisTexto">{{ o.items.length }} artículo(s): {{ itemsSummary(o) }}</p>
                  </div>
                }
              </div>
            }
          }

          @case ('contacts') {
            <h2 class="mb-4 font-serif text-xl font-bold text-verde-700">Mensajes de contacto</h2>
            @if (loadingLog()) {
              <div class="space-y-2">@for (s of [1,2,3]; track s) { <div class="skeleton h-16 w-full"></div> }</div>
            } @else if (contacts().length === 0) {
              <div class="card-surface p-10 text-center text-grisTexto">No hay mensajes.</div>
            } @else {
              <div class="space-y-3">
                @for (c of contacts(); track c.id) {
                  <div class="card-surface p-4">
                    <div class="flex items-center justify-between">
                      <p class="font-semibold text-verde-700">{{ c.name }}</p>
                      <p class="text-xs text-grisTexto">{{ c.createdAt | date: 'short' }}</p>
                    </div>
                    <p class="text-xs text-grisTexto">{{ c.email }}{{ c.phone ? ' · ' + c.phone : '' }}</p>
                    <p class="mt-2 text-sm text-gray-700">{{ c.message }}</p>
                  </div>
                }
              </div>
            }
          }

          @case ('settings') {
            <div class="card-surface max-w-2xl p-6">
              <h2 class="font-serif text-xl font-bold text-verde-700">Conexión con GitHub (base de datos)</h2>
              <p class="mt-1 text-sm text-grisTexto">
                Configura el repositorio y un token de acceso fino (contents: read &amp; write) para que las operaciones CRUD se guarden como commits en <code class="rounded bg-crema px-1">products.json</code>.
              </p>
              <form [formGroup]="ghForm" (ngSubmit)="saveGithub()" class="mt-5 grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="owner">Owner</label><input id="owner" formControlName="owner" class="field" placeholder="mi-usuario" /></div>
                <div><label class="label" for="repo">Repositorio</label><input id="repo" formControlName="repo" class="field" placeholder="lanas-medina-db" /></div>
                <div><label class="label" for="branch">Rama</label><input id="branch" formControlName="branch" class="field" placeholder="main" /></div>
                <div><label class="label" for="ppath">Ruta products.json</label><input id="ppath" formControlName="productsPath" class="field" /></div>
                <div class="sm:col-span-2"><label class="label" for="opath">Ruta orders-log.json</label><input id="opath" formControlName="ordersPath" class="field" /></div>
                <div class="sm:col-span-2">
                  <label class="label" for="token">Token (se guarda solo en este navegador)</label>
                  <input id="token" type="password" formControlName="token" class="field" placeholder="github_pat_..." />
                </div>
                <div class="sm:col-span-2 flex flex-wrap gap-3">
                  <button type="submit" class="btn-primary">Guardar y conectar</button>
                  <button type="button" (click)="testConnection()" class="btn-outline">Probar conexión</button>
                  <button type="button" (click)="clearGithub()" class="btn-ghost text-rosa-600">Desconectar</button>
                </div>
              </form>
              @if (db.lastError()) {
                <p class="mt-4 rounded-lg bg-rosa-50 px-3 py-2 text-sm text-rosa-600">{{ db.lastError() }}</p>
              }
              <p class="mt-4 text-xs text-grisTexto">
                Sin conexión, la app funciona en modo local usando el catálogo incluido y guardando cambios en este navegador.
              </p>
            </div>
          }
        }
      </div>
    </section>

    <!-- Product form modal -->
    @if (formOpen()) {
      <div class="fixed inset-0 z-50 grid place-items-center p-4">
        <button type="button" aria-label="Cerrar" class="absolute inset-0 animate-fade-in bg-black/40" (click)="closeForm()"></button>
        <div class="relative z-10 w-full max-w-lg animate-fade-in rounded-3xl bg-white p-6 shadow-2xl">
          <h3 class="font-serif text-2xl font-bold text-verde-800">{{ editing() ? 'Editar producto' : 'Nuevo producto' }}</h3>
          <form [formGroup]="productForm" (ngSubmit)="saveProduct()" class="mt-5 grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="label" for="nombre">Nombre</label>
              <input id="nombre" formControlName="nombre" class="field" />
            </div>
            <div>
              <label class="label" for="categoria">Categoría</label>
              <input id="categoria" formControlName="categoria" class="field" list="cats" />
              <datalist id="cats">@for (c of catalog.categories(); track c) { <option [value]="c"></option> }</datalist>
            </div>
            <div>
              <label class="label" for="stock">Stock</label>
              <input id="stock" type="number" formControlName="stock" class="field" min="0" />
            </div>
            <div>
              <label class="label" for="unidad">Precio unidad (S/.)</label>
              <input id="unidad" type="number" step="0.01" formControlName="unidad" class="field" />
            </div>
            <div>
              <label class="label" for="paquete">Precio paquete (S/.)</label>
              <input id="paquete" type="number" step="0.01" formControlName="paquete" class="field" />
            </div>
            <div class="sm:col-span-2">
              <label class="label" for="imagen">URL de imagen</label>
              <input id="imagen" formControlName="imagen" class="field" placeholder="assets/img/... o https://..." />
            </div>
            <div class="sm:col-span-2">
              <label class="label" for="file">O sube una imagen</label>
              <input id="file" type="file" accept="image/*" (change)="onFile($event)" class="field" />
            </div>
            @if (productForm.value.imagen) {
              <img [src]="productForm.value.imagen!" alt="preview" (error)="onImgError($event)" class="sm:col-span-2 h-32 w-full rounded-xl object-cover" />
            }
            <div class="sm:col-span-2">
              <label class="label" for="descripcion">Descripción</label>
              <textarea id="descripcion" rows="2" formControlName="descripcion" class="field resize-none"></textarea>
            </div>
            <div class="sm:col-span-2">
              <label class="label" for="reco">Recomendaciones</label>
              <textarea id="reco" rows="2" formControlName="recomendaciones" class="field resize-none"></textarea>
            </div>
            <label class="sm:col-span-2 flex items-center gap-2 text-sm text-verde-700">
              <input type="checkbox" formControlName="destacado" class="h-4 w-4 rounded" /> Marcar como destacado
            </label>
            <div class="sm:col-span-2 flex justify-end gap-3">
              <button type="button" (click)="closeForm()" class="btn-ghost">Cancelar</button>
              <button type="submit" class="btn-primary" [disabled]="productForm.invalid || saving()">
                {{ saving() ? 'Guardando…' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Delete confirm -->
    @if (deleteTarget()) {
      <div class="fixed inset-0 z-50 grid place-items-center p-4">
        <button type="button" aria-label="Cerrar" class="absolute inset-0 animate-fade-in bg-black/40" (click)="deleteTarget.set(null)"></button>
        <div class="relative z-10 w-full max-w-sm animate-fade-in rounded-3xl bg-white p-6 text-center shadow-2xl">
          <p class="text-4xl">🗑️</p>
          <h3 class="mt-3 font-serif text-xl font-bold text-verde-800">Eliminar producto</h3>
          <p class="mt-1 text-sm text-grisTexto">¿Seguro que deseas eliminar <strong>{{ deleteTarget()!.nombre }}</strong>?</p>
          <div class="mt-5 flex justify-center gap-3">
            <button type="button" (click)="deleteTarget.set(null)" class="btn-ghost">Cancelar</button>
            <button type="button" (click)="doDelete()" class="btn-primary" [disabled]="saving()">Eliminar</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AdminDashboardComponent {
  readonly catalog = inject(CatalogService);
  readonly db = inject(GithubDbService);
  readonly auth = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly tab = signal<Tab>('products');
  readonly tabs: { id: Tab; label: string }[] = [
    { id: 'products', label: 'Productos' },
    { id: 'orders', label: 'Pedidos' },
    { id: 'contacts', label: 'Mensajes' },
    { id: 'settings', label: 'Ajustes GitHub' },
  ];

  readonly formOpen = signal(false);
  readonly editing = signal<Product | null>(null);
  readonly saving = signal(false);
  readonly deleteTarget = signal<Product | null>(null);

  readonly allOrders = signal<Order[]>([]);
  readonly contacts = signal<ContactMessage[]>([]);
  readonly loadingLog = signal(false);

  readonly productForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required]],
    categoria: ['', [Validators.required]],
    unidad: [0, [Validators.required, Validators.min(0)]],
    paquete: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.min(0)]],
    imagen: ['assets/img/logo.png', [Validators.required]],
    descripcion: [''],
    recomendaciones: [''],
    destacado: [false],
  });

  readonly ghForm = this.fb.nonNullable.group({
    owner: [''],
    repo: [''],
    branch: ['main'],
    productsPath: ['data/products.json'],
    ordersPath: ['data/orders-log.json'],
    token: [''],
  });

  readonly isLive = computed(() => this.db.mode() === 'live');

  constructor() {
    void this.catalog.load();
    const cfg = this.db.getConfig();
    this.ghForm.patchValue({
      owner: cfg.owner,
      repo: cfg.repo,
      branch: cfg.branch,
      productsPath: cfg.productsPath,
      ordersPath: cfg.ordersPath,
      token: cfg.token,
    });
    void this.loadLog();
  }

  tabClass(id: Tab): string {
    return this.tab() === id
      ? '-mb-px border-b-2 border-rosa-500 px-4 py-2 text-sm font-semibold text-rosa-600'
      : 'px-4 py-2 text-sm font-medium text-grisTexto hover:text-verde-700';
  }

  itemsSummary(o: Order): string {
    return o.items.map((i) => `${i.nombre} (${i.tipo}) ×${i.cantidad}`).join(', ');
  }

  async loadLog(): Promise<void> {
    this.loadingLog.set(true);
    try {
      const log = await this.orderService.allOrders();
      this.allOrders.set(log.orders);
      this.contacts.set(log.contacts);
    } finally {
      this.loadingLog.set(false);
    }
  }

  // Product CRUD ---------------------------------------------------------------
  openCreate(): void {
    this.editing.set(null);
    this.productForm.reset({
      nombre: '',
      categoria: '',
      unidad: 0,
      paquete: 0,
      stock: 0,
      imagen: 'assets/img/logo.png',
      descripcion: '',
      recomendaciones: '',
      destacado: false,
    });
    this.formOpen.set(true);
  }

  openEdit(p: Product): void {
    this.editing.set(p);
    this.productForm.reset({
      nombre: p.nombre,
      categoria: p.categoria,
      unidad: p.unidad,
      paquete: p.paquete,
      stock: p.stock ?? 0,
      imagen: p.imagen,
      descripcion: p.descripcion ?? '',
      recomendaciones: p.recomendaciones ?? '',
      destacado: p.destacado ?? false,
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
  }

  onFile(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => this.productForm.patchValue({ imagen: reader.result as string });
    reader.readAsDataURL(file);
  }

  async saveProduct(): Promise<void> {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const v = this.productForm.getRawValue();
    try {
      if (this.editing()) {
        await this.catalog.updateProduct({ ...this.editing()!, ...v });
        this.toast.success('Producto actualizado.');
      } else {
        await this.catalog.addProduct(v);
        this.toast.success('Producto creado.');
      }
      this.formOpen.set(false);
    } catch {
      this.toast.error('No se pudo guardar en GitHub. Revisa la conexión.');
    } finally {
      this.saving.set(false);
    }
  }

  confirmDelete(p: Product): void {
    this.deleteTarget.set(p);
  }

  async doDelete(): Promise<void> {
    const target = this.deleteTarget();
    if (!target) return;
    this.saving.set(true);
    try {
      await this.catalog.deleteProduct(target.id);
      this.toast.success('Producto eliminado.');
      this.deleteTarget.set(null);
    } catch {
      this.toast.error('No se pudo eliminar.');
    } finally {
      this.saving.set(false);
    }
  }

  // GitHub settings ------------------------------------------------------------
  saveGithub(): void {
    this.db.setConfig(this.ghForm.getRawValue());
    this.toast.success(this.db.isConfigured() ? 'Conectado a GitHub.' : 'Configuración guardada (modo local).');
    void this.catalog.load(true);
    void this.loadLog();
  }

  async testConnection(): Promise<void> {
    this.db.setConfig(this.ghForm.getRawValue());
    if (!this.db.isConfigured()) {
      this.toast.info('Completa owner, repo y token para conectar.');
      return;
    }
    await this.catalog.load(true);
    if (this.db.mode() === 'live') {
      this.toast.success('Conexión exitosa con GitHub.');
    } else {
      this.toast.error(this.db.lastError() ?? 'No se pudo conectar.');
    }
  }

  clearGithub(): void {
    this.db.clearConfig();
    this.ghForm.patchValue({ owner: '', repo: '', token: '' });
    this.toast.info('Desconectado. Usando modo local.');
    void this.catalog.load(true);
  }

  onImgError(event: Event): void {
    (event.target as HTMLImageElement).src = 'assets/img/logo.png';
  }
}
