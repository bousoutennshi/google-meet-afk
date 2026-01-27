import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                content: resolve(__dirname, 'src/content.ts'),
                popup: resolve(__dirname, 'src/popup.ts')
            },
            output: {
                entryFileNames: '[name].js',
                // Chrome拡張機能では各ファイルを個別にビルド
                format: 'es',
                // コード分割を無効化
                manualChunks: undefined
            }
        },
        // Chrome拡張機能用の設定
        minify: false,
        sourcemap: false
    },
    test: {
        globals: true,
        environment: 'happy-dom',
        include: ['src/**/*.test.ts'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            include: ['src/**/*.ts'],
            exclude: ['src/**/*.test.ts', 'src/**/__tests__/**']
        }
    }
});
