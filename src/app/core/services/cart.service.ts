import { Injectable, computed, effect, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PriceType, Product } from '../models/product.model';

export interface CartItem {
  productId: number;
  nombre: string;
  tipo: PriceType;
  precio: number;
  cantidad: number;
  imagen: string;
}

const CART_KEY = 'lm_cart';
const DISCOUNT_THRESHOLD = 200;
const DISCOUNT_RATE = 0.05;

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>(this.restore());
  readonly items = this._items.asReadonly();

  readonly isOpen = signal<boolean>(false);

  readonly count = computed(() => this._items().reduce((n, i) => n + i.cantidad, 0));
  readonly subtotal = computed(() =>
    this._items().reduce((sum, i) => sum + i.precio * i.cantidad, 0),
  );
  readonly discount = computed(() =>
    this.subtotal() > DISCOUNT_THRESHOLD ? this.subtotal() * DISCOUNT_RATE : 0,
  );
  readonly taxableBase = computed(() => this.subtotal() - this.discount());
  readonly tax = computed(() => this.taxableBase() * environment.taxRate);
  readonly total = computed(() => this.taxableBase() + this.tax());
  readonly isEmpty = computed(() => this._items().length === 0);

  constructor() {
    effect(() => localStorage.setItem(CART_KEY, JSON.stringify(this._items())));
  }

  add(product: Product, tipo: PriceType, cantidad = 1): void {
    const precio = tipo === 'paquete' ? product.paquete : product.unidad;
    this._items.update((list) => {
      const existing = list.find((i) => i.productId === product.id && i.tipo === tipo);
      if (existing) {
        return list.map((i) =>
          i.productId === product.id && i.tipo === tipo
            ? { ...i, cantidad: i.cantidad + cantidad }
            : i,
        );
      }
      return [
        ...list,
        { productId: product.id, nombre: product.nombre, tipo, precio, cantidad, imagen: product.imagen },
      ];
    });
  }

  setQuantity(productId: number, tipo: PriceType, cantidad: number): void {
    if (cantidad <= 0) {
      this.remove(productId, tipo);
      return;
    }
    this._items.update((list) =>
      list.map((i) => (i.productId === productId && i.tipo === tipo ? { ...i, cantidad } : i)),
    );
  }

  increment(productId: number, tipo: PriceType): void {
    this._items.update((list) =>
      list.map((i) =>
        i.productId === productId && i.tipo === tipo ? { ...i, cantidad: i.cantidad + 1 } : i,
      ),
    );
  }

  decrement(productId: number, tipo: PriceType): void {
    const item = this._items().find((i) => i.productId === productId && i.tipo === tipo);
    if (item && item.cantidad <= 1) {
      this.remove(productId, tipo);
      return;
    }
    this._items.update((list) =>
      list.map((i) =>
        i.productId === productId && i.tipo === tipo ? { ...i, cantidad: i.cantidad - 1 } : i,
      ),
    );
  }

  remove(productId: number, tipo: PriceType): void {
    this._items.update((list) =>
      list.filter((i) => !(i.productId === productId && i.tipo === tipo)),
    );
  }

  clear(): void {
    this._items.set([]);
  }

  open(): void {
    this.isOpen.set(true);
  }
  close(): void {
    this.isOpen.set(false);
  }
  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  private restore(): CartItem[] {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[];
    } catch {
      return [];
    }
  }
}
