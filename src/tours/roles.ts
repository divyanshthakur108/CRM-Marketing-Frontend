import { can, type Action } from '../lib/rbac';

/**
 * The server names roles like `org_owner` or `creative_contributor`, while lib/rbac.ts uses OWNER,
 * CREATIVE_EDITOR and so on. Tours translate server names here so a tour is only offered for
 * actions the person's role may really do. Unknown roles get nothing (safe default).
 */
const SERVER_TO_RBAC: Record<string, string> = {
  org_owner: 'OWNER',
  marketing_manager: 'MARKETING_MANAGER',
  creative_contributor: 'CREATIVE_EDITOR',
  sales_agent: 'SALES_AGENT',
  viewer: 'VIEWER',
};

/** A client approver reviews creatives; they do nothing else listed in rbac.ts. */
const CLIENT_APPROVER_ACTIONS: Action[] = ['approve:creative', 'request:revision'];

export function roleCan(role: string | undefined, action: Action): boolean {
  if (!role) return false;
  if (role === 'client_approver') return CLIENT_APPROVER_ACTIONS.includes(action);
  return can(SERVER_TO_RBAC[role] ?? role, action);
}
