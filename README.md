# TeamRally

**Play more. Meet people. Build community.**

[Visit the live website](https://team-rally-website.vercel.app)

TeamRally is a community platform concept for finding local sports players, teams, pickup games, leagues, tournaments, and events. This repository contains the public landing page and the waitlist/contact experience for the project; it is not the TeamRally mobile or full product application.

![TeamRally app preview](https://i.postimg.cc/431tVn9Q/Group-1000002564.png)

## What the site showcases

- Discover nearby games, leagues, tournaments, and sports events.
- Connect with players based on sports, interests, skill level, and availability.
- Find a team or recruit players.
- Coordinate with other players and follow a sports community.
- Explore RallyMarket, a concept for buying, selling, trading, or donating sports equipment.
- Join the waitlist or send the TeamRally team a message.

## Technology

- React 18 and TypeScript
- Vite
- Tailwind CSS
- Lucide icons
- Formspree for the waitlist and contact forms

## Run locally

### Requirements

- Node.js 18 or newer
- npm

### Install and start

```bash
npm install
npm run dev
```

Vite prints the local development URL after startup (typically `http://localhost:5173`).

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run the TypeScript check for the app. |

## Terms of use and privacy policy

The text is in `legal/`, and shows at `/terms/` and `/privacy/`. The app has the same text in `assets/legal/`, so change both together. Have a lawyer check it before the app is released.

## Forms and configuration

The waitlist form collects a name, email, state, age, sports and hobby interests, and beta-testing interest. The contact form collects a name, email, and message. Both forms currently submit to Formspree from `components/Waitlist.tsx` and `components/Contact.tsx`.

Before deploying your own copy, configure those forms with a Formspree endpoint you control and ensure your privacy information matches the data collected.

A Supabase client helper is present in `lib/supabase.ts` and expects `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` if imported. The current landing page does not use that helper for its forms, so Supabase credentials are not needed to run the page as it is currently wired.

## Build and deploy

Create a production build with:

```bash
npm run build
```

The static output is written to `dist/`. Deploy that directory with a static host such as Vercel, Netlify, or Cloudflare Pages. The live site currently uses Vercel.

## Project layout

```text
components/  Landing page sections, forms, and UI components
lib/         Shared client helpers
assets/      Project assets
public/      Static files served as-is
```
