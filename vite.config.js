import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    base: './',
    build: {
        minify: 'terser',
        terserOptions: {
            compress: {
                drop_console: true,
                drop_debugger: true,
                passes: 2,
                pure_funcs: ['console.log', 'console.info', 'console.warn'],
            },
            mangle: {
                toplevel: true,
            },
            format: {
                comments: false,
            },
        },
        rollupOptions: {
            output: {
                manualChunks: {
                    'react-vendor': ['react', 'react-dom'],
                    'recharts-vendor': ['recharts'],
                    'lucide-vendor': ['lucide-react'],
                    'utils-vendor': ['uuid', 'canvas-confetti'],
                },
            },
        },
        chunkSizeWarningLimit: 1000,
        sourcemap: false,
        reportCompressedSize: false,
        target: 'esnext',
    },
})
