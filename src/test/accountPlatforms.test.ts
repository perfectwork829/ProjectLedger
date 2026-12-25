import { describe, expect, it } from 'vitest';
import {
  isAiPlatform,
  isFreelancerPlatform,
  isProfileAccountPlatform,
  isUnitedStatesCountry,
  maskSsn,
} from '@/lib/accountPlatforms';
import { aiProjectRoleLabel, isAiPlatformWorkKind } from '@/lib/aiTaskRoles';

describe('accountPlatforms', () => {
  it('classifies freelancer, AI, and profile platforms', () => {
    expect(isFreelancerPlatform('upwork')).toBe(true);
    expect(isAiPlatform('afterquery')).toBe(true);
    expect(isAiPlatform('alignerr')).toBe(true);
    expect(isProfileAccountPlatform('handshake_ai')).toBe(true);
    expect(isProfileAccountPlatform('gmail')).toBe(false);
  });

  it('detects United States country values', () => {
    expect(isUnitedStatesCountry('United States')).toBe(true);
    expect(isUnitedStatesCountry('Canada')).toBe(false);
  });

  it('masks SSN to last four digits', () => {
    expect(maskSsn('123-45-6789')).toBe('***-**-6789');
  });
});

describe('aiTaskRoles', () => {
  it('labels AI project roles and work kinds', () => {
    expect(isAiPlatformWorkKind('ai_platform')).toBe(true);
    expect(aiProjectRoleLabel('chemistry')).toBe('Chemistry');
    expect(aiProjectRoleLabel('programming')).toBe('Programming');
  });
});
