import { isGameAdmin } from '@actfan/shared/roles';

/** F1 admin (role ampf1_admin) — admins are per game on actfansports. */
export function isAdmin(user: Record<string, unknown> | undefined): boolean {
  return isGameAdmin(user, 'f1');
}
