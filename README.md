# TeamRally Website

The marketing and waitlist website for TeamRally, a community platform for finding local sports players, teams, games, and events.

The site is built with React, TypeScript, Vite, Tailwind CSS, and Formspree.

## Features

- Responsive landing page
- About, benefits, features, and how-it-works sections
- Waitlist registration modal
- Formspree waitlist submission
- Beta tester interest collection
- SEO metadata and structured data
- Mobile-friendly navigation and scroll controls

## Requirements

- Node.js 18 or newer
- npm

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

The Vite development URL is usually `http://localhost:5173`.

## Scripts

```bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run preview   # Preview the production build
npm run lint      # Run ESLint
npm run typecheck # Run TypeScript type checking
npm test          # Run the test suite
```

## Project structure

```
components/     React page sections (Hero, About, Features, etc.)
assets/         Source images
public/images/  Images served by the site
src/test/       Vitest tests
```

## Build

```bash
npm run build
```

The generated site is written to `dist/`.

## Waitlist submissions

Waitlist submissions are sent to Formspree from `components/Waitlist.tsx`.

The form collects:

- Name
- Email address
- State
- Age
- Hobbies and sports interests
- Beta testing interest

Replace the Formspree endpoint before deploying if you do not control the existing form.

## Deployment

Deploy the contents of `dist/` to a static hosting provider.

Examples include Vercel, Netlify, Cloudflare Pages, and GitHub Pages.

## License

A license is not currently included.
