import {defineConfig, type Plugin, type ViteDevServer} from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';
import {lintThemeCss, type LintState} from './src/themeCssLint';

const themeDir = path.resolve(__dirname, 'theme');
const repoRoot = __dirname;

function cssLintPlugin(): Plugin {
    let state: LintState = {messages: []};
    let server: ViteDevServer | undefined;

    const broadcast = () => {
        server?.ws.send({type: 'custom', event: 'css-lint:result', data: state});
    };

    const lint = async () => {
        state = await lintThemeCss(themeDir, repoRoot);
        broadcast();
    };

    const onCssChange = (file: string) => {
        if (file.endsWith('.css') && file.startsWith(themeDir)) void lint();
    };

    return {
        name: 'theme-css-lint',
        configureServer(s) {
            server = s;
            s.ws.on('css-lint:request', (_data, client) => {
                client.send('css-lint:result', state);
            });
            s.watcher.add(themeDir);
            s.watcher.on('change', onCssChange);
            s.watcher.on('add', onCssChange);
            s.watcher.on('unlink', onCssChange);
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
