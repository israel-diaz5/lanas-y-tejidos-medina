import { Injectable, computed, signal } from '@angular/core';
import { Address, Role, StoredUser, User } from '../models/user.model';

const USERS_KEY = 'lm_users';
const SESSION_KEY = 'lm_session';

/**
 * Demo-grade auth. Passwords are stored as a lightweight non-cryptographic
 * hash in localStorage — this simulates a backend and MUST NOT be treated as
 * real security. In production this would be delegated to an auth provider.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<User | null>(null);

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'ROLE_ADMIN');
  readonly isClient = computed(() => this._user()?.role === 'ROLE_CLIENT');
  readonly wishlist = computed(() => this._user()?.wishlist ?? []);

  constructor() {
    this.seedAdmin();
    this.restoreSession();
  }

  // ---------------------------------------------------------------------------
  // Session
  // ---------------------------------------------------------------------------
  private restoreSession(): void {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return;
    const stored = this.readUsers().find((u) => u.id === id);
    if (stored) this._user.set(this.toPublic(stored));
  }

  register(name: string, email: string, password: string): { ok: boolean; error?: string } {
    const users = this.readUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'Ya existe una cuenta con ese correo.' };
    }
    const user: StoredUser = {
      id: cryptoId(),
      name,
      email,
      role: 'ROLE_CLIENT',
      addresses: [],
      wishlist: [],
      createdAt: new Date().toISOString(),
      passwordHash: hash(password),
    };
    users.push(user);
    this.writeUsers(users);
    this.startSession(user);
    return { ok: true };
  }

  login(email: string, password: string): { ok: boolean; error?: string } {
    const stored = this.readUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!stored || stored.passwordHash !== hash(password)) {
      return { ok: false, error: 'Correo o contraseña incorrectos.' };
    }
    this.startSession(stored);
    return { ok: true };
  }

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
    this._user.set(null);
  }

  private startSession(stored: StoredUser): void {
    localStorage.setItem(SESSION_KEY, stored.id);
    this._user.set(this.toPublic(stored));
  }

  // ---------------------------------------------------------------------------
  // Wishlist
  // ---------------------------------------------------------------------------
  toggleWishlist(productId: number): void {
    this.mutateCurrent((u) => {
      const exists = u.wishlist.includes(productId);
      u.wishlist = exists
        ? u.wishlist.filter((id) => id !== productId)
        : [...u.wishlist, productId];
    });
  }

  isWishlisted(productId: number): boolean {
    return this.wishlist().includes(productId);
  }

  // ---------------------------------------------------------------------------
  // Addresses / profile
  // ---------------------------------------------------------------------------
  addAddress(address: Omit<Address, 'id'>): void {
    this.mutateCurrent((u) => {
      u.addresses = [...u.addresses, { ...address, id: cryptoId() }];
    });
  }

  removeAddress(id: string): void {
    this.mutateCurrent((u) => {
      u.addresses = u.addresses.filter((a) => a.id !== id);
    });
  }

  updateProfile(name: string): void {
    this.mutateCurrent((u) => {
      u.name = name;
    });
  }

  private mutateCurrent(mutator: (u: StoredUser) => void): void {
    const current = this._user();
    if (!current) return;
    const users = this.readUsers();
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx === -1) return;
    mutator(users[idx]);
    this.writeUsers(users);
    this._user.set(this.toPublic(users[idx]));
  }

  // ---------------------------------------------------------------------------
  // Storage helpers
  // ---------------------------------------------------------------------------
  private readUsers(): StoredUser[] {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as StoredUser[];
    } catch {
      return [];
    }
  }

  private writeUsers(users: StoredUser[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  private toPublic(stored: StoredUser): User {
    const { passwordHash: _omit, ...rest } = stored;
    void _omit;
    return { ...rest };
  }

  private seedAdmin(): void {
    const users = this.readUsers();
    if (!users.some((u) => u.role === 'ROLE_ADMIN')) {
      users.push({
        id: 'admin-seed',
        name: 'Administradora Medina',
        email: 'admin@lanasmedina.com',
        role: 'ROLE_ADMIN' as Role,
        addresses: [],
        wishlist: [],
        createdAt: new Date().toISOString(),
        passwordHash: hash('admin123'),
      });
      this.writeUsers(users);
    }
  }
}

function hash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

function cryptoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}
