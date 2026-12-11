import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
                display: [
                    '"Plus Jakarta Sans"',
                    'Figtree',
                    ...defaultTheme.fontFamily.sans,
                ],
            },
            colors: {
                studio: {
                    canvas: '#F9F8FA',
                    surface: '#FFFFFF',
                    lilac: '#C38BFA',
                    'lilac-hover': '#B474F7',
                    forest: '#3A7D58',
                    'forest-hover': '#2F6849',
                    coral: '#FB854B',
                    'coral-hover': '#F07234',
                },
            },
        },
    },

    plugins: [forms],
};
