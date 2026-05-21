import {describe, expect, it} from 'vitest';
import stylelint from 'stylelint';

const lint = async (code: string) => {
    const result = await stylelint.lint({code});
    return result.results[0]!.warnings.map(w => w.rule);
};

describe('stylelint config', () => {
    it('accepts modern, valid CSS', async () => {
        const rules = await lint(`
            :root { --gap: 10px; }
            body {
                background: rgb(0 0 0 / 50%);
                margin: 0;
                gap: var(--gap);
            }
            main { inset: 0; }
        `);
        expect(rules).toEqual([]);
    });

    it('rejects vendor prefixes', async () => {
        const rules = await lint(`body { -webkit-transform: rotate(45deg); }`);
        expect(rules).toContain('property-no-vendor-prefix');
    });

    it('rejects legacy rgba() / rgb(r, g, b) notation', async () => {
        const rules = await lint(`body { color: rgba(0, 0, 0, 0.5); }`);
        expect(rules).toContain('color-function-notation');
    });

    it('rejects decimal alpha (forces percentage)', async () => {
        const rules = await lint(`body { color: rgb(0 0 0 / 0.5); }`);
        expect(rules).toContain('alpha-value-notation');
    });

    it('rejects unknown properties', async () => {
        const rules = await lint(`body { fooo: bar; }`);
        expect(rules).toContain('property-no-unknown');
    });

    it('rejects unknown units', async () => {
        const rules = await lint(`body { width: 10xx; }`);
        expect(rules).toContain('unit-no-unknown');
    });

    it('rejects unknown at-rules', async () => {
        const rules = await lint(`@nope { body { color: red; } }`);
        expect(rules).toContain('at-rule-no-unknown');
    });

    it('rejects unknown functions', async () => {
        const rules = await lint(`body { color: bogus(red); }`);
        expect(rules).toContain('function-no-unknown');
    });

    it('rejects 0px (length-zero-no-unit), but allows 0 in custom properties', async () => {
        const flagged = await lint(`body { margin: 0px; }`);
        expect(flagged).toContain('length-zero-no-unit');

        const ok = await lint(`:root { --offset: 0px; }`);
        expect(ok).not.toContain('length-zero-no-unit');
    });

    it('rejects legacy media-feature range syntax', async () => {
        const rules = await lint(`@media (min-width: 800px) { body { color: red; } }`);
        expect(rules).toContain('media-feature-range-notation');
    });

    it('allows PascalCase class selectors (Partyboi templates)', async () => {
        const rules = await lint(`.TextSlide { padding: 10px; }`);
        expect(rules).not.toContain('selector-class-pattern');
    });

    it('allows CSS nesting', async () => {
        const rules = await lint(`
            main {
                inset: 0;
                &.shown { opacity: 100%; }
            }
        `);
        expect(rules).toEqual([]);
    });
});
