# Chalkpad Pro Clone

A high-fidelity, modern clone of the Chalkpad Pro college web application, ready for deployment to Vercel.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Build for production (pre-Vercel deployment check):
   ```bash
   npm run build
   ```

## Project Structure

- `index.html`: Main landing / login page.
- `*.html`: Additional pages (dynamic building is configured).
- `css/`: Styling files.
- `js/`: Application logic scripts.
- `vite.config.js`: Configuration that automatically compiles all root HTML files.
