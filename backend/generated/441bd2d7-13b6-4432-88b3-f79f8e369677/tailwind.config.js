module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./index.html",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#3498db",
        secondary: "#f1c40f",
        accent: "#e74c3c",
        dark: "#2f343a",
        light: "#f9f9f9",
      },
      spacing: {
        128: "32rem",
        256: "64rem",
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            color: theme("colors.dark"),
            "[class~='lead']": {
              fontSize: theme("fontSize.lg"),
            },
          },
        },
      }),
    },
  },
  plugins: [],
};