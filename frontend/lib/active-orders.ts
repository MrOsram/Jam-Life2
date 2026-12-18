"use client";

/* Real active-order count for the shell badge. Signed-in customers use the
   server list; the local (demo) order store is only consulted when no session
   exists, so production never falls back to demo data. */

import { useAuth } from "./auth";
import { useMyOrders } from "./commerce";
import { useJam } from "./state";
import { ACTIVE_STATUS } from "./data";

export function useActiveOrderCount(): number {
  const { ready, isAuthenticated } = useAuth();
  const server = useMyOrders();
  const { orders, ready: jamReady } = useJam();

  if (!ready) return 0;
  if (isAuthenticated) return server.orders.filter((o) => ACTIVE_STATUS.includes(o.status)).length;
  return jamReady ? orders.filter((o) => ACTIVE_STATUS.includes(o.status)).length : 0;
}
