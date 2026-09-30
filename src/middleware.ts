
/**
 * @fileOverview Decommissioned Middleware Node.
 * NOTE: Middleware is incompatible with 'output: export'. 
 * Route protection is now handled by src/components/guards/AuthRouteGuard.tsx 
 * to ensure 100% compatibility with Capacitor and static hosting.
 */

export const config = {
  matcher: [],
};

export default function middleware() {
  return;
}
