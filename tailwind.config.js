// Конфігурація Tailwind: потрібна лише для збірки css/tailwind.css (на сайт не підключається).
// Tailwind сканує обидві сторінки й скрипт редактора (він створює розмітку з класами).
// Збірка: npx tailwindcss@3 -c tailwind.config.js -i input.css -o css/tailwind.css --minify
module.exports = {
  content: ["./index.html", "./iceberg.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        night: "#0b1f3a",
        surface: "#12304f",
        line: "#5b7fa3",
        ink: "#eaf6ff",
        muted: "#9fb6cc",
        primary: { DEFAULT: "#39c5bb", hover: "#5fd6cd" },
      },
      maxWidth: { page: "1208px" },
      spacing: { header: "72px" },
      fontFamily: {
        heading: ["Unbounded", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
};
