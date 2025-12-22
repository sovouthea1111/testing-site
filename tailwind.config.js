import defaultTheme from "tailwindcss/defaultTheme";
import forms from "@tailwindcss/forms";

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./app/components/**/*.{js,vue,ts}",
        "./app/layouts/**/*.vue",
        "./app/pages/**/*.vue",
        "./app/plugins/**/*.{js,ts}",
        "./app/app.vue",
        "./app/error.vue",
        "./nuxt.config.{js,ts}",
    ],

    theme: {
        extend: {
            fontFamily: {
                primary: "Catamaran",
                sans: ["Catamaran", "Figtree", ...defaultTheme.fontFamily.sans],
            },
            colors: {
                primary: "rgb(164, 203, 60)",
                "primary-70": "rgb(164, 203, 60, 0.7)",
                "primary-30": "rgb(164, 203, 60, 0.3)",
                secondary: "#252563",
                "secondary-80": "rgba(37, 37, 99, 0.8)",
                "secondary-50": "#1C2434",
                "secondary-20": "rgba(37, 37, 99, 0.2)",
                accent: "#627251",
                neutral: "rgba(0, 0, 0, 0.7)",
                "black-15": "rgba(0, 0, 0, 0.15)",
                "black-30": "rgba(0, 0, 0, 0.3)",
                "white-30": "rgba(255, 255, 255, 0.3)",
            },

            fontSize: {
                // desktop or laptop font sizes
                "d-p-xs": ["0.75rem", "1.5"], //12px
                "d-p-s": ["1rem", "1.5"], //16px
                "d-p": ["1.25rem", "1.5"], //20px
                "d-h4": ["1.5rem", "1.5"], //24px
                "d-h3": ["1.75rem", "1.5"], //28px
                "d-h2": ["2.25rem", "1.5"], //36px
                "d-h1": ["3rem", "1.5"], //48px

                // mobile and tablet font sizes
                "m-p-xs": ["0.438rem", "1.5"], //7px
                "m-p-s": ["0.594rem", "1.5"], //9.5px
                "m-p": ["0.75rem", "1.5"], //12px
                "m-h4": ["0.875rem", "1.5"], //14px
                "m-h3": ["1.25rem", "1.5"], //20px
                "m-h2": ["1.75rem", "1.5"], //28px
                "m-h1": ["1.75rem", "1.5"], //28px
            },

            screens: {
                sm: "480px",
            },
        },
    },

    plugins: [forms],
};

