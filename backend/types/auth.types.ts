/**
 * Auth-related TypeScript types shared across backend modules.
 */

export interface SessionUser {
  id: string;
  email?: string | null;
  name?: string;
  role?: string;
  image?: string | null;
}

/** Auth context passed to route handlers by auth middleware HOFs */
export interface AuthContext {
  user: SessionUser;
}

/** Auth context for vendor routes — includes resolved vendorProfileId */
export interface VendorAuthContext extends AuthContext {
  vendorId: string;
}
