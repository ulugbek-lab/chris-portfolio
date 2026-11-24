// Shared by Webpack and Turbopack so both compile the same Tailwind utilities.
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
