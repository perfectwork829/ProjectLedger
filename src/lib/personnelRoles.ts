export const PERSONNEL_ROLES = [
  { value: 'caller', label: 'Caller', icon: '📞', color: 'bg-blue-500' },
  { value: 'developer_for_job', label: 'Developer For Job', icon: '🧑‍💼', color: 'bg-cyan-500' },
  { value: 'developer', label: 'Developer', icon: '💻', color: 'bg-emerald-500' },
  { value: 'broker', label: 'Broker', icon: '🤝', color: 'bg-amber-500' },
  { value: 'recruiter', label: 'Recruiter', icon: '🎯', color: 'bg-rose-500' },
  { value: 'friend', label: 'Friend', icon: '👋', color: 'bg-violet-500' },
  { value: 'real_resident', label: 'Real resident', icon: '🏠', color: 'bg-teal-600' },
] as const;

export type PersonnelRole = (typeof PERSONNEL_ROLES)[number]['value'];

export const PERSONNEL_ROLES_MAP: Record<string, (typeof PERSONNEL_ROLES)[number]> = Object.fromEntries(
  PERSONNEL_ROLES.map((r) => [r.value, r]),
);

export function personnelRoleLabel(role: string | null | undefined): string {
  if (!role) return '';
  return PERSONNEL_ROLES_MAP[role]?.label || role.replace(/_/g, ' ');
}

/** Roles that can own freelancing, AI, workspace, and payment accounts. */
export const ACCOUNT_OWNER_ROLES = ['real_resident', 'developer', 'developer_for_job', 'caller'] as const;

export type AccountOwnerRole = (typeof ACCOUNT_OWNER_ROLES)[number];

export function isAccountOwnerRole(role: string | null | undefined): boolean {
  return ACCOUNT_OWNER_ROLES.includes(role as AccountOwnerRole);
}

export const ACCOUNT_OWNER_ROLE_HINT =
  'real residents, developers, developers for jobs, and callers';

export function personnelFullName(person: {
  first_name?: string | null;
  middle_name?: string | null;
  last_name?: string | null;
}): string {
  return [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(' ').trim();
}
