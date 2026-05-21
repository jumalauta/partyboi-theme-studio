import {defineConfig, type Plugin, type ViteDevServer} from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path';
import fs from 'fs';
import stylelint from 'stylelint';

const themeDir = path.resolve(__dirname, 'theme');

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

function cssLintPlugin(): Plugin {
    let state: LintState = {messages: []};
    let server: ViteDevServer | undefined;

    const broadcast = () => {
        server?.ws.send({type: 'custom', event: 'css-lint:result', data: state});
    };

    const lint = async () => {
        const files = fs.existsSync(themeDir)
            ? fs.readdirSync(themeDir)
                .filter((f: string) => f.endsWith('.css'))
                .map((f: string) => path.join(themeDir, f))
            : [];

        if (files.length === 0) {
            state = {messages: []};
            broadcast();
            return;
        }

        try {
            const result = await stylelint.lint({files});
            const messages: LintMessage[] = result.results.flatMap(r =>
                r.warnings.map(w => ({
                    file: path.relative(__dirname, r.source ?? ''),
                    line: w.line,
                    column: w.column,
                    rule: w.rule,
                    text: w.text.replace(new RegExp(`\\s*\\(${w.rule}\\)$`), ''),
                    severity: w.severity as 'error' | 'warning',
                }))
            );
            state = {messages};
        } catch (err) {
            state = {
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
        broadcast();
    };

    return {
        name: 'theme-css-lint',
        configureServer(s) {
            server = s;
            s.ws.on('css-lint:request', (_data, client) => {
                client.send('css-lint:result', state);
            });
            s.watcher.add(themeDir);
            s.watcher.on('change', file => {
                if (file.endsWith('.css') && file.startsWith(themeDir)) {
                    void lint();
                }
            });
            s.watcher.on('add', file => {
                if (file.endsWith('.css') && file.startsWith(themeDir)) {
                    void lint();
                }
            });
            s.watcher.on('unlink', file => {
                if (file.endsWith('.css') && file.startsWith(themeDir)) {
                    void lint();
                }
            });
            void lint();
        },
    };
}

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        cssLintPlugin(),
        {
            name: 'watch-extra-dirs',
            configureServer(server) {
                server.watcher.add(themeDir);
                server.watcher.on('change', (file) => {
                    if (file.endsWith('.css') || file.endsWith('theme.json')) {
                        server.ws.send({
                            type: 'full-reload',
                            path: '*'
                        });
                    }
                });
            }
        }
    ],
    resolve: {
        alias: [
            {
                find: /^\/assets\/screen\/screen.js$/,
                replacement: (_match) => {
                    return path.resolve(__dirname, 'src', `screenMock.ts`);
                }
            },
            {
                find: /^\/assets\/screen\/(.+)$/,
                replacement: (_match, p1) => {
                    return path.resolve(__dirname, 'theme', p1);
                }
            }
        ]
    }
})
