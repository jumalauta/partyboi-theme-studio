import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {lintThemeCss} from './themeCssLint';

let tmp: string;

beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'theme-lint-'));
});

afterEach(() => {
    fs.rmSync(tmp, {recursive: true, force: true});
});

const write = (name: string, body: string) => {
    fs.writeFileSync(path.join(tmp, name), body);
};

describe('lintThemeCss', () => {
    it('returns empty messages when the directory has no CSS', async () => {
        const state = await lintThemeCss(tmp);
        expect(state).toEqual({messages: []});
    });

    it('returns empty messages when the directory does not exist', async () => {
        const state = await lintThemeCss(path.join(tmp, 'does-not-exist'));
        expect(state).toEqual({messages: []});
    });

    it('returns empty messages for clean CSS', async () => {
        write('screen.css', `body { margin: 0; }\n`);
        const state = await lintThemeCss(tmp);
        expect(state.messages).toEqual([]);
    });

    it('flags legacy syntax with file, line, column, and rule populated', async () => {
        write('screen.css', `body {\n    color: rgba(0, 0, 0, 0.5);\n}\n`);
        const state = await lintThemeCss(tmp, tmp);
        expect(state.messages.length).toBeGreaterThan(0);
        const colorMsg = state.messages.find(m => m.rule === 'color-function-notation');
        expect(colorMsg).toBeDefined();
        expect(colorMsg!.file).toBe('screen.css');
        expect(colorMsg!.line).toBe(2);
        expect(colorMsg!.severity).toBe('error');
    });

    it('strips the trailing "(rule-name)" suffix that stylelint appends to text', async () => {
        write('screen.css', `body { fooo: bar; }\n`);
        const state = await lintThemeCss(tmp);
        const msg = state.messages.find(m => m.rule === 'property-no-unknown');
        expect(msg).toBeDefined();
        expect(msg!.text).not.toMatch(/\(property-no-unknown\)$/);
    });

    it('makes file paths relative to repoRoot', async () => {
        write('screen.css', `body { fooo: bar; }\n`);
        const repoRoot = path.dirname(tmp);
        const state = await lintThemeCss(tmp, repoRoot);
        expect(state.messages[0]!.file).toBe(path.join(path.basename(tmp), 'screen.css'));
    });

    it('lints every .css file in the directory', async () => {
        write('a.css', `body { fooo: bar; }\n`);
        write('b.css', `body { wibble: wobble; }\n`);
        write('ignored.json', `{}`);
        const state = await lintThemeCss(tmp);
        const files = new Set(state.messages.map(m => path.basename(m.file)));
        expect(files).toEqual(new Set(['a.css', 'b.css']));
    });
});
