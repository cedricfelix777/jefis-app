/**
 * @fileOverview Role definitions and permission helpers for Jefis.
 */

export type UserRole = 'user' | 'seller' | 'moderator' | 'admin';

export const PERMISSIONS = {
  ACCESS_ADMIN: ['admin', 'moderator'],
  MANAGE_FEATURES: ['admin'],
  MANAGE_USERS: ['admin', 'moderator'],
  MANAGE_CONTENT: ['admin', 'moderator'],
  BROADCAST: ['admin'],
};

/**
 * Checks if a role has permission for a specific action.
 */
export function hasPermission(role: UserRole, action: keyof typeof PERMISSIONS): boolean {
  return PERMISSIONS[action].includes(role);
}

/**
 * Interface for Role-based User data in Firestore.
 */
export interface JefisUser {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  status: 'active' | 'suspended' | 'banned';
  createdAt: any;
}
