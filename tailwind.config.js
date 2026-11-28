const withOpacity = (cssVar) =>
  `color-mix(in srgb, var(${cssVar}) calc(<alpha-value> * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: withOpacity('--color-brand'),
          hover: withOpacity('--color-brand-hover'),
          deep: withOpacity('--color-brand-deep'),
          soft: withOpacity('--color-brand-soft'),
          'hero-eyebrow': withOpacity('--color-brand-hero-eyebrow'),
          'hero-body': withOpacity('--color-brand-hero-body'),
        },
        canvas: withOpacity('--color-canvas'),
        surface: withOpacity('--color-surface'),
        ink: withOpacity('--color-ink'),
        status: {
          success: withOpacity('--color-status-success'),
          'success-soft': withOpacity('--color-status-success-soft'),
          warning: withOpacity('--color-status-warning'),
          'warning-text': withOpacity('--color-status-warning-text'),
          'warning-strong': withOpacity('--color-status-warning-strong'),
          'warning-border': withOpacity('--color-status-warning-border'),
          'warning-soft': withOpacity('--color-status-warning-soft'),
          danger: withOpacity('--color-status-danger'),
          'danger-text': withOpacity('--color-status-danger-text'),
          'danger-border': withOpacity('--color-status-danger-border'),
          'danger-soft': withOpacity('--color-status-danger-soft'),
          info: withOpacity('--color-status-info'),
          'info-soft': withOpacity('--color-status-info-soft'),
        },
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        serif: ['Poppins', 'sans-serif'],
        mono: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
