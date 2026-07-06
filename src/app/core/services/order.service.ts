import { Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  ContactMessage,
  Order,
  OrderChannel,
  OrderLineItem,
} from '../models/order.model';
import { CartItem } from './cart.service';
import { GithubDbService } from './github-db.service';

export interface CheckoutTotals {
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
}

export interface CheckoutCustomer {
  userId?: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
}

const LOCAL_ORDERS_KEY = 'lm_my_orders';

@Injectable({ providedIn: 'root' })
export class OrderService {
  readonly submitting = signal(false);

  constructor(private db: GithubDbService) {}

  buildLineItems(items: CartItem[]): OrderLineItem[] {
    return items.map((i) => ({
      productId: i.productId,
      nombre: i.nombre,
      tipo: i.tipo,
      precio: i.precio,
      cantidad: i.cantidad,
    }));
  }

  async createOrder(
    channel: OrderChannel,
    items: CartItem[],
    totals: CheckoutTotals,
    customer: CheckoutCustomer,
    notes?: string,
  ): Promise<Order> {
    const order: Order = {
      id: 'ORD-' + Date.now().toString(36).toUpperCase(),
      createdAt: new Date().toISOString(),
      channel,
      status: channel === 'gateway' ? 'confirmado' : 'pendiente',
      items: this.buildLineItems(items),
      subtotal: round(totals.subtotal),
      tax: round(totals.tax),
      discount: round(totals.discount),
      total: round(totals.total),
      customer,
      notes,
    };

    this.submitting.set(true);
    try {
      await this.db.appendOrder(order);
    } finally {
      this.submitting.set(false);
    }
    this.storeLocal(order);
    return order;
  }

  async logContact(contact: Omit<ContactMessage, 'id' | 'createdAt'>): Promise<void> {
    const record: ContactMessage = {
      id: 'MSG-' + Date.now().toString(36).toUpperCase(),
      createdAt: new Date().toISOString(),
      ...contact,
    };
    await this.db.appendContact(record);
  }

  buildWhatsAppUrl(items: CartItem[], totals: CheckoutTotals, customer?: CheckoutCustomer): string {
    const lines: string[] = ['Hola 👋', '', 'Deseo realizar el siguiente pedido:', ''];
    items.forEach((i) => {
      lines.push(`🧶 ${i.nombre} (${i.tipo}) x${i.cantidad} — ${money(i.precio * i.cantidad)}`);
    });
    lines.push('');
    lines.push(`Subtotal: ${money(totals.subtotal)}`);
    if (totals.discount > 0) lines.push(`Descuento: -${money(totals.discount)}`);
    lines.push(`IGV (18%): ${money(totals.tax)}`);
    lines.push(`💰 Total: ${money(totals.total)}`);
    if (customer?.name) {
      lines.push('');
      lines.push(`Cliente: ${customer.name}`);
      if (customer.address) lines.push(`Dirección: ${customer.address}${customer.city ? ', ' + customer.city : ''}`);
      if (customer.phone) lines.push(`Teléfono: ${customer.phone}`);
    }
    const message = encodeURIComponent(lines.join('\n'));
    return `https://wa.me/${environment.whatsappNumber}?text=${message}`;
  }

  myOrders(): Order[] {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) ?? '[]') as Order[];
    } catch {
      return [];
    }
  }

  allOrders() {
    return this.db.fetchOrdersLog();
  }

  private storeLocal(order: Order): void {
    const orders = this.myOrders();
    orders.unshift(order);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  }
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function money(n: number): string {
  return `${environment.currencySymbol} ${n.toFixed(2)}`;
}
