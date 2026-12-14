const {
  iconsPlugin,
  getIconCollections,
} = require("@egoist/tailwindcss-icons");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [],
  theme: {
    extend: {
      // Matches the live demo: centred container with 1rem side padding and its own max-width steps.
      container: {
        center: true,
        padding: "1rem",
        screens: {
          DEFAULT: "100%",
          xs: "420px",
          sm: "640px",
          md: "768px",
          lg: "1024px",
        },
      },
    },
  },
  plugins: [iconsPlugin()],
};
