/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: { extend: { colors: { ink: "#172033", brand: "#174ea6", canvas: "#f4f6fa" }, boxShadow: { soft: "0 8px 30px rgba(20,35,70,.07)" } } },
  plugins: []
};