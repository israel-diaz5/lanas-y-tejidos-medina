export type Role = 'ROLE_CLIENT' | 'ROLE_ADMIN';

export interface Address {
  id: string;
  label: string;
  line1: string;
  city: string;
  reference?: string;
  phone?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  addresses: Address[];
  wishlist: number[];
  createdAt: string;
}

/** Stored user record includes the (demo) password hash. */
export interface StoredUser extends User {
  passwordHash: string;
}
