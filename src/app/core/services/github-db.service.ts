import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProductsDb } from '../models/product.model';
import { OrdersLog } from '../models/order.model';

export interface GithubConfig {
  owner: string;
  repo: string;
  branch: string;
  productsPath: string;
  ordersPath: string;
  token: string;
}

interface GithubContentResponse {
  content: string;
  sha: string;
  encoding: string;
}

const CONFIG_KEY = 'lm_github_config';
const PRODUCTS_CACHE_KEY = 'lm_products_cache';
const ORDERS_CACHE_KEY = 'lm_orders_cache';
const API = 'https://api.github.com';

@Injectable({ providedIn: 'root' })
export class GithubDbService {
  /** 'live' when talking to GitHub, 'local' when using the bundled fallback. */
  readonly mode = signal<'live' | 'local'>('local');
  readonly lastError = signal<string | null>(null);

  private shaCache = new Map<string, string>();

  constructor(private http: HttpClient) {
    this.refreshMode();
  }

  // ---------------------------------------------------------------------------
  // Configuration (env defaults, overridable at runtime via localStorage)
  // ---------------------------------------------------------------------------
  getConfig(): GithubConfig {
    const base: GithubConfig = {
      owner: environment.github.owner,
      repo: environment.github.repo,
      branch: environment.github.branch || 'main',
      productsPath: environment.github.productsPath,
      ordersPath: environment.github.ordersPath,
      token: environment.github.token,
    };
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (raw) {
        return { ...base, ...(JSON.parse(raw) as Partial<GithubConfig>) };
      }
    } catch {
      /* ignore malformed config */
    }
    return base;
  }

  setConfig(patch: Partial<GithubConfig>): void {
    const merged = { ...this.getConfig(), ...patch };
    // Do not persist env-provided token if runtime one is empty.
    localStorage.setItem(CONFIG_KEY, JSON.stringify(merged));
    this.shaCache.clear();
    this.refreshMode();
  }

  clearConfig(): void {
    localStorage.removeItem(CONFIG_KEY);
    this.shaCache.clear();
    this.refreshMode();
  }

  isConfigured(): boolean {
    const c = this.getConfig();
    return !!(c.owner && c.repo && c.token);
  }

  private refreshMode(): void {
    this.mode.set(this.isConfigured() ? 'live' : 'local');
  }

  // ---------------------------------------------------------------------------
  // Products
  // ---------------------------------------------------------------------------
  async fetchProductsDb(): Promise<ProductsDb> {
    if (this.isConfigured()) {
      try {
        const db = await this.getJson<ProductsDb>(this.getConfig().productsPath);
        this.mode.set('live');
        this.lastError.set(null);
        return this.normalizeDb(db);
      } catch (err) {
        this.lastError.set(this.describe(err));
        this.mode.set('local');
      }
    }
    return this.normalizeDb(await this.fallbackProductsDb());
  }

  async saveProductsDb(db: ProductsDb, message: string): Promise<void> {
    localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(db));
    if (this.isConfigured()) {
      await this.putJson(this.getConfig().productsPath, db, message);
      this.mode.set('live');
    } else {
      this.mode.set('local');
    }
  }

  // ---------------------------------------------------------------------------
  // Orders / contacts log
  // ---------------------------------------------------------------------------
  async fetchOrdersLog(): Promise<OrdersLog> {
    if (this.isConfigured()) {
      try {
        const log = await this.getJson<OrdersLog>(this.getConfig().ordersPath);
        this.mode.set('live');
        return this.normalizeLog(log);
      } catch (err) {
        // A missing file is expected on first run — fall through to local.
        this.lastError.set(this.describe(err));
      }
    }
    return this.normalizeLog(this.fallbackOrdersLog());
  }

  async appendOrder(order: OrdersLog['orders'][number]): Promise<void> {
    const log = await this.fetchOrdersLog();
    log.orders.unshift(order);
    await this.saveOrdersLog(log, `[Order] ${order.id} vía ${order.channel}`);
  }

  async appendContact(contact: OrdersLog['contacts'][number]): Promise<void> {
    const log = await this.fetchOrdersLog();
    log.contacts.unshift(contact);
    await this.saveOrdersLog(log, `[Contact] ${contact.name}`);
  }

  private async saveOrdersLog(log: OrdersLog, message: string): Promise<void> {
    localStorage.setItem(ORDERS_CACHE_KEY, JSON.stringify(log));
    if (this.isConfigured()) {
      await this.putJson(this.getConfig().ordersPath, log, message);
    }
  }

  // ---------------------------------------------------------------------------
  // GitHub Contents API primitives
  // ---------------------------------------------------------------------------
  private async getJson<T>(path: string): Promise<T> {
    const c = this.getConfig();
    const url = `${API}/repos/${c.owner}/${c.repo}/contents/${path}?ref=${encodeURIComponent(c.branch)}`;
    const res = await firstValueFrom(
      this.http.get<GithubContentResponse>(url, { headers: this.headers() }),
    );
    this.shaCache.set(path, res.sha);
    return JSON.parse(decodeBase64(res.content)) as T;
  }

  private async putJson(path: string, data: unknown, message: string): Promise<void> {
    const c = this.getConfig();
    let sha = this.shaCache.get(path);
    if (!sha) {
      // Resolve current sha (file may or may not exist).
      try {
        const url = `${API}/repos/${c.owner}/${c.repo}/contents/${path}?ref=${encodeURIComponent(c.branch)}`;
        const res = await firstValueFrom(
          this.http.get<GithubContentResponse>(url, { headers: this.headers() }),
        );
        sha = res.sha;
      } catch {
        sha = undefined;
      }
    }
    const url = `${API}/repos/${c.owner}/${c.repo}/contents/${path}`;
    const body: Record<string, unknown> = {
      message,
      content: encodeBase64(JSON.stringify(data, null, 2)),
      branch: c.branch,
    };
    if (sha) body['sha'] = sha;
    const res = await firstValueFrom(
      this.http.put<{ content: { sha: string } }>(url, body, { headers: this.headers() }),
    );
    if (res?.content?.sha) this.shaCache.set(path, res.content.sha);
  }

  private headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.getConfig().token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  // ---------------------------------------------------------------------------
  // Fallbacks & normalization
  // ---------------------------------------------------------------------------
  private async fallbackProductsDb(): Promise<ProductsDb> {
    const cached = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (cached) {
      try {
        return JSON.parse(cached) as ProductsDb;
      } catch {
        /* ignore */
      }
    }
    return firstValueFrom(this.http.get<ProductsDb>(environment.localProductsUrl));
  }

  private fallbackOrdersLog(): OrdersLog {
    const cached = localStorage.getItem(ORDERS_CACHE_KEY);
    if (cached) {
      try {
        return JSON.parse(cached) as OrdersLog;
      } catch {
        /* ignore */
      }
    }
    return { orders: [], contacts: [] };
  }

  private normalizeDb(db: ProductsDb): ProductsDb {
    return {
      categories: db.categories?.length ? db.categories : [],
      products: db.products ?? [],
    };
  }

  private normalizeLog(log: OrdersLog): OrdersLog {
    return { orders: log.orders ?? [], contacts: log.contacts ?? [] };
  }

  private describe(err: unknown): string {
    if (err && typeof err === 'object' && 'status' in err) {
      const e = err as { status: number; statusText?: string };
      if (e.status === 401) return 'Token de GitHub inválido o expirado (401).';
      if (e.status === 403) return 'Acceso denegado por GitHub (403).';
      if (e.status === 404) return 'Archivo o repositorio no encontrado (404).';
      return `Error de GitHub (${e.status} ${e.statusText ?? ''}).`;
    }
    return 'No se pudo conectar con GitHub.';
  }
}

// UTF-8 safe base64 helpers -----------------------------------------------------
function encodeBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function decodeBase64(b64: string): string {
  const clean = b64.replace(/\s/g, '');
  const bin = atob(clean);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
