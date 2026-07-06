export interface Product {
  id: number;
  nombre: string;
  categoria: string;
  unidad: number;
  paquete: number;
  imagen: string;
  descripcion?: string;
  recomendaciones?: string;
  stock?: number;
  destacado?: boolean;
}

export interface ProductsDb {
  categories: string[];
  products: Product[];
}

export type PriceType = 'unidad' | 'paquete';
