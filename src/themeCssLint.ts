import fs from 'fs';
import path from 'path';
import stylelint from 'stylelint';

export type LintMessage = {
    file: string;
    line: number;
    column: number;
    rule: string;
    text: string;
    severity: 'error' | 'warning';
};

export type LintState = {
    messages: LintMessage[];
};

const findCssFiles = (dir: string): string[] => {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter((f: string) => f.endsWith('.css'))
        .map((f: string) => path.join(dir, f));
};

export const lintThemeCss = async (themeDir: string, repoRoot: string = themeDir): Promise<LintState> => {
    const files = findCssFiles(themeDir);
    if (files.length === 0) return {messages: []};

    try {
        const result = await stylelint.lint({files});
        const messages: LintMessage[] = result.results.flatMap(r =>
            r.warnings.map(w => ({
                file: path.relative(repoRoot, r.source ?? ''),
                line: w.line,
                column: w.column,
                rule: w.rule,
                text: w.text.replace(new RegExp(`\\s*\\(${w.rule}\\)$`), ''),
                severity: w.severity as 'error' | 'warning',
            }))
        );
        return {messages};
    } catch (err) {
        return {
            messages: [{
                file: 'theme',
                line: 0,
                column: 0,
                rule: 'stylelint',
                text: err instanceof Error ? err.message : String(err),
                severity: 'error',
            }],
        };
    }
};
