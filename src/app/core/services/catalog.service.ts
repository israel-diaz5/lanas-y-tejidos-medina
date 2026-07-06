import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../models/product.model';
import { GithubDbService } from './github-db.service';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly _products = signal<Product[]>([]);
  private readonly _categories = signal<string[]>([]);
  private readonly _loading = signal<boolean>(false);
  private readonly _loaded = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly products = this._products.asReadonly();
  readonly categories = this._categories.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly loaded = this._loaded.asReadonly();
  readonly error = this._error.asReadonly();

  readonly featured = computed(() => this._products().filter((p) => p.destacado));
  readonly source = computed(() => this.db.mode());

  constructor(private db: GithubDbService) {}

  async load(force = false): Promise<void> {
    if (this._loaded() && !force) return;
    this._loading.set(true);
    this._error.set(null);
    try {
      const data = await this.db.fetchProductsDb();
      this._products.set(data.products);
      this._categories.set(data.categories);
      this._loaded.set(true);
    } catch {
      this._error.set('No se pudo cargar el catálogo.');
    } finally {
      this._loading.set(false);
    }
  }

  getById(id: number): Product | undefined {
    return this._products().find((p) => p.id === id);
  }

  private async persist(message: string): Promise<void> {
    await this.db.saveProductsDb(
      { categories: this._categories(), products: this._products() },
      message,
    );
  }

  async addProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const nextId = this._products().reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const created: Product = { ...product, id: nextId };
    this._products.update((list) => [...list, created]);
    this.ensureCategory(created.categoria);
    await this.persist(`Agregar producto: ${created.nombre}`);
    return created;
  }

  async updateProduct(product: Product): Promise<void> {
    this._products.update((list) => list.map((p) => (p.id === product.id ? product : p)));
    this.ensureCategory(product.categoria);
    await this.persist(`Editar producto: ${product.nombre}`);
  }

  async deleteProduct(id: number): Promise<void> {
    const target = this.getById(id);
    this._products.update((list) => list.filter((p) => p.id !== id));
    await this.persist(`Eliminar producto: ${target?.nombre ?? id}`);
  }

  private ensureCategory(cat: string): void {
    if (cat && !this._categories().includes(cat)) {
      this._categories.update((c) => [...c, cat]);
    }
  }
}
