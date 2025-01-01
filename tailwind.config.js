/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            gridTemplateColumns: {
                // creates grid-cols-1 to grid-cols-100
                ...Array.from({ length: 100 }, (_, i) => i + 1).reduce(
                    (acc, num) => {
                        acc[
                            `grid-cols-${num}`
                        ] = `repeat(${num}, minmax(0, 1fr))`;
                        return acc;
                    },
                    {}
                ),
            },
            gridTemplateRows: {
                // creates grid-rows-1 to grid-rows-100
                ...Array.from({ length: 100 }, (_, i) => i + 1).reduce(
                    (acc, num) => {
                        acc[
                            `grid-rows-${num}`
                        ] = `repeat(${num}, minmax(0, 1fr))`;
                        return acc;
                    },
                    {}
                ),
            },
        },
    },
    plugins: [],
};
