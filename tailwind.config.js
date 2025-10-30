// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      boxShadow: {
        'glow-green': '0 0 15px #00ff99',
      },
      keyframes: {
        flicker: {
          '0%, 18%, 22%, 25%, 53%, 57%, 100%': { opacity: 1 },
          '20%, 24%, 55%': { opacity: 0.4 },
        },
      },
      animation: {
        flicker: 'flicker 1.5s infinite',
      },
    },
  },
};
