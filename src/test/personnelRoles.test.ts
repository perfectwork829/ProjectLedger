import { describe, expect, it } from 'vitest';
import { PERSONNEL_ROLES, isAccountOwnerRole, personnelFullName, personnelRoleLabel } from '@/lib/personnelRoles';
import { parseAccountUniversities, universitiesFromPersonnel } from '@/lib/accountPersonnel';

describe('personnelRoles', () => {
  it('includes Real resident with the existing personnel roles', () => {
    expect(PERSONNEL_ROLES.map((r) => r.value)).toEqual([
      'caller',
      'developer_for_job',
      'developer',
      'broker',
      'recruiter',
      'friend',
      'real_resident',
    ]);
    expect(personnelRoleLabel('real_resident')).toBe('Real resident');
  });

  it('allows account ownership only for identity-holding roles', () => {
    expect(isAccountOwnerRole('real_resident')).toBe(true);
    expect(isAccountOwnerRole('developer')).toBe(true);
    expect(isAccountOwnerRole('developer_for_job')).toBe(true);
    expect(isAccountOwnerRole('caller')).toBe(true);
    expect(isAccountOwnerRole('friend')).toBe(false);
    expect(isAccountOwnerRole('broker')).toBe(false);
    expect(isAccountOwnerRole('recruiter')).toBe(false);
  });

  it('builds a full name from personnel fields', () => {
    expect(personnelFullName({ first_name: 'Ada', last_name: 'Lovelace' })).toBe('Ada Lovelace');
  });
});

describe('accountPersonnel', () => {
  it('maps personnel universities onto account education rows', () => {
    const rows = universitiesFromPersonnel(
      JSON.stringify([{ name: 'MIT', course: 'CS', start_date: '2018-09-01', end_date: '2022-06-01' }]),
    );
    expect(rows[0]).toMatchObject({ name: 'MIT', course: 'CS', graduate_date: '2022-06-01' });
    expect(parseAccountUniversities([{ name: 'Oxford', course: 'Law', level: 'master', graduate_date: '2020-07-01' }])[0].level).toBe('master');
  });
});
