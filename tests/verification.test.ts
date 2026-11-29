import { describe, it, expect } from 'vitest';
import { CASES } from '../src/verification/cases';

describe('Verification suite (shared with the in-app Testing page)', () => {
  for (const c of CASES) {
    it(`${c.id} [${c.module} / ${c.category}] ${c.title}`, () => {
      const out = c.run();
      expect(out.pass, `expected: ${c.expected}\nactual:   ${out.actual}`).toBe(true);
    });
  }
});
