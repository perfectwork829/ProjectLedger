import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('ResumeDetailLayout', () => {
  it('flows sections into two columns on desktop and keeps each section intact', () => {
    const source = readFileSync(resolve(__dirname, '../components/ResumeDetailLayout.tsx'), 'utf8');
    expect(source).toContain('lg:columns-2');
    expect(source).toContain('break-inside-avoid');
    expect(source).not.toContain('lg:sticky');
  });
});
