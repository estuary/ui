import ChildProcess from 'child_process';
import { readFileSync } from 'fs';
import fs from 'fs/promises';
import path from 'path';
import type { Dependency } from 'rollup-plugin-license';

import { babelOptimizerPlugin } from '@graphql-codegen/client-preset';
import react from '@vitejs/plugin-react';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import license from 'rollup-plugin-license';
import spdxSatisfies from 'spdx-satisfies';
import { type Plugin } from 'vite';
import checker from 'vite-plugin-checker';
import circleDependency from 'vite-plugin-circular-dependency';
import { compression } from 'vite-plugin-compression2';
import { ViteImageOptimizer as viteImageOptimizer } from 'vite-plugin-image-optimizer';
import { sri } from 'vite-plugin-sri3';
import wasm from 'vite-plugin-wasm';
import viteTsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

// Licenses a bundled package may have
const ALLOWED_LICENSES = [
    '0BSD',
    'Apache-2.0',
    'BSD-2-Clause',
    'BSD-3-Clause',
    'ISC',
    'MIT',
    'MPL-2.0',
    'Unlicense',
];

function getCommitHash() {
    try {
        // Try local branch first
        return ChildProcess.execSync('git rev-parse HEAD').toString().trim();
    } catch {
        return null;
    }
}

const writeVersionToFile: () => Plugin = () => ({
    name: 'write-version-to-file',
    async config(config) {
        try {
            const commitId = getCommitHash();

            // Make sure we got something
            if (!commitId) {
                console.error(`Failed to get details from git`, {
                    commitId,
                });
                return;
            }

            // Store off when we did the build (not used right now)
            const builtAt = new Date();

            // Skip writing meta.json under Vitest — each test run would overwrite the
            // file with the current HEAD, causing the dev server's compiled-in
            // __ESTUARY_UI_COMMIT_ID__ to diverge from meta.json and falsely trigger
            // the update banner.
            if (!process.env['VITEST']) {
                // Get the output ready
                const output = JSON.stringify({
                    builtAt,
                    commitId,
                });

                // Make sure the file is there
                const file = './public/meta.json';
                await fs
                    .access(path.dirname(file))
                    .catch(() =>
                        fs.mkdir(path.dirname(file), { recursive: true })
                    );

                // Write content to file
                await fs
                    .writeFile(file, output)
                    .then(() => {
                        console.log(`Wrote ${output} to ${file}`);
                    })
                    .catch((err) => {
                        console.error(err);
                    });
            }

            // Return back so the app can access this property
            return {
                define: {
                    ['__ESTUARY_UI_COMMIT_ID__']: JSON.stringify(commitId),
                    ['__ESTUARY_UI_COMMIT_DATE__']: JSON.stringify(builtAt),
                },
            };
        } catch (err) {
            console.error(err);
        }
    },
});

// Whether a bundled package's license is allowed
function isLicenseAllowed({ name, license }: Dependency) {
    if (name?.startsWith('@estuary/')) {
        return true;
    }

    try {
        return spdxSatisfies(license ?? '', ALLOWED_LICENSES);
    } catch {
        // Not a valid SPDX expression
        return false;
    }
}

// https://vitejs.dev/config/
export default defineConfig({
    build: {
        assetsDir: 'static',
        outDir: './build',
        target: browserslistToEsbuild(),
        rollupOptions: {
            plugins: [
                license({
                    sourcemap: true,
                    thirdParty: {
                        output: {
                            // Output file into public directory which is included in the build output.
                            file: './public/vendor.license.txt',
                        },
                        // Fails the build on a bundled package with a license
                        // that isn't allowed, or none
                        allow: {
                            test: isLicenseAllowed,
                            failOnUnlicensed: true,
                            failOnViolation: true,
                        },
                    },
                }),
            ],
        },
    },

    optimizeDeps: {
        include: ['@estuary/flow-web'],
        exclude: ['storybook-static/*'],
        entries: ['index.html'],
    },

    // Browser versions of the Node modules `json-refs` imports
    resolve: {
        alias: {
            path: 'path-browserify',
            querystring: 'querystring-es3',
        },
    },

    preview: { port: 3000, strictPort: true },
    server: { port: 3000, strictPort: true },
    test: {
        clearMocks: true,
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./src/setupTests.ts'],
        testTimeout: 10000, // more time for auto retries
        restoreMocks: true,
        // Since Node 25, `globalThis.localStorage` is Node's own Web Storage,
        // which is undefined unless Node is started with --localstorage-file.
        // It takes precedence over jsdom's localStorage, so tests calling
        // localStorage.setItem throw. Turning it off lets jsdom's be used.
        execArgv: ['--no-experimental-webstorage'],
        server: {
            deps: {
                inline: ['@estuary/flow-web'],
            },
        },
        include: ['src/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
        exclude: [
            '**/playwright-tests/**',

            // Below are defaults
            '**/node_modules/**',
            '**/dist/**',
            '**/cypress/**',
            '**/.{idea,git,cache,output,temp}/**',
            '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
        ],
    },

    // https://github.com/vitejs/awesome-vite#plugins
    plugins: [
        viteTsconfigPaths(),

        // Deps
        react({
            jsxImportSource: '@emotion/react',
            babel: {
                plugins: [
                    [
                        babelOptimizerPlugin,
                        { artifactDirectory: './src/gql-types' },
                    ],
                ],
            },
        }),
        wasm(),

        // Build/Deploy stuff
        writeVersionToFile(),
        // No SVGs: svgo isn't installed, so each one logs an error.
        viteImageOptimizer({ test: /\.(jpe?g|png|gif|tiff|webp|avif)$/i }),
        sri(), // make sure this is before compression
        compression({
            algorithm: 'gzip',
            exclude: /\.(br|gz)$/i,
            include: /\.(js|mjs|json|css|html|wasm)$/i,
            deleteOriginalAssets: false,
        }),

        // Quality Control
        checker({
            typescript: {
                tsconfigPath: './tsconfig.json',
            },
        }),
        circleDependency({}),
    ],
});
