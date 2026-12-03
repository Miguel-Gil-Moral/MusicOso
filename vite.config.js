import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/css/login.css',
                'resources/css/welcome.css',
                'resources/js/app.js',
                'resources/css/components/confirm-leave-level.css',
                'resources/js/components/confirm-leave-level.js',
                'resources/css/components/hoja-dialog.css',
                'resources/js/components/hoja-dialog.js',
                'resources/css/games/osoDancer.css',
                'resources/js/games/osoDancer/app.js',
                'resources/css/games/GuitarherOso.css',
                'resources/js/games/GuitarherOso/Controls.js',
            ],
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        tailwindcss(),
    ],
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
