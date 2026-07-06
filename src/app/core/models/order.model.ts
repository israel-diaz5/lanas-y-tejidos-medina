import { PriceType } from './product.model';

export interface OrderLineItem {
  productId: number;
  nombre: string;
  tipo: PriceType;
  precio: number;
  cantidad: number;
}

export type OrderChannel = 'whatsapp' | 'gateway';
export type OrderStatus = 'pendiente' | 'confirmado' | 'enviado' | 'entregado';

export interface Order {
  id: string;
  createdAt: string;
  channel: OrderChannel;
  status: OrderStatus;
  items: OrderLineItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  customer: {
    userId?: string;
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
  };
  notes?: string;
}

export interface ContactMessage {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface OrdersLog {
  orders: Order[];
  contacts: ContactMessage[];
}
