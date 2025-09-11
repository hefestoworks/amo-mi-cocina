/** @type {import('tailwindcss').Config} */
 export default {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // "Amo mi cocina" color palette
      colors: {
        'primary': '#D96C3B',      // Tu naranja/terracota principal
        'background': '#FFF9F5',   // El blanco roto para fondos
        'text-primary': '#1C1C1C', // El negro para el texto principal
        'accent-dark': '#004B87',  // El azul oscuro como acento
        'accent-light': '#2C6A9C', // El azul más claro como acento secundario
      },
    },
  },
  plugins: [],
}
