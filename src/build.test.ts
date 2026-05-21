import {describe, expect, it} from 'vitest';
import {execSync} from 'child_process';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const zipPath = path.join(repoRoot, 'screen.zip');

describe('npm run build', () => {
    it('produces screen.zip at the repo root with the expected entries', () => {
        execSync('npm run build', {cwd: repoRoot, stdio: 'pipe'});

        expect(fs.existsSync(zipPath)).toBe(true);

        const listing = execSync(`unzip -Z1 ${JSON.stringify(zipPath)}`, {encoding: 'utf8'})
            .trim()
            .split('\n')
            .sort();

        const themeFiles = fs.readdirSync(path.join(repoRoot, 'theme'))
            .filter(f => !f.startsWith('.') && !f.startsWith('._'))
            .sort();

        expect(listing).toEqual(themeFiles);
        expect(listing).toContain('screen.css');
        expect(listing).toContain('theme.json');
    }, 30_000);

    it('excludes dotfiles and macOS AppleDouble files', () => {
        const themeDir = path.join(repoRoot, 'theme');
        const dotfile = path.join(themeDir, '.DS_Store');
        const appleDouble = path.join(themeDir, '._screen.css');
        fs.writeFileSync(dotfile, 'junk');
        fs.writeFileSync(appleDouble, 'junk');

        try {
            execSync('npm run build', {cwd: repoRoot, stdio: 'pipe'});
            const listing = execSync(`unzip -Z1 ${JSON.stringify(zipPath)}`, {encoding: 'utf8'})
                .trim()
                .split('\n');

            expect(listing).not.toContain('.DS_Store');
            expect(listing).not.toContain('._screen.css');
        } finally {
            fs.unlinkSync(dotfile);
            fs.unlinkSync(appleDouble);
        }
    }, 30_000);
});
