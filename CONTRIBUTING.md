# Contributing to ValoGuess

Thanks for helping improve **ValoGuess**! Contributions of all sizes are welcome — from fixing typos and mobile UI bugs to proposing new game modes.

> Looking to update **game logic, Callouts words, or Guess the Agent questions**? Head over to the companion [ValoGuess Socket Server](https://github.com/Valoguess/valoguess-socket-server) repository.

## Ways to Contribute

- **Bug fixes:** layout issues, broken interactions, edge cases in lobby or gameplay.
- **Mobile & accessibility polish:** touch target sizing, keyboard navigation, contrast in dark and light themes.
- **UI & visuals:** Solo game modes (`src/app/(protected)/(home)/daily/`), Callouts card visuals, Guess the Agent & Third Wheel board polish, and public SEO landing pages.
- **Solo datasets & engines:** refine Map Callouts coordinates, Ability Blitz entries, Kill or Tag? damage scenarios, or Imposter traits inside `src/lib/solo/`.
- **Ideas & feedback:** open an issue to discuss bigger features or new VALORANT party game modes before starting work.

## Local Setup

You'll need **Node.js 24+**, **pnpm**, **PostgreSQL**, **Redis**, and a local [ValoGuess Socket Server](https://github.com/Valoguess/valoguess-socket-server).

```bash
git clone https://github.com/Valoguess/valoguess.git
cd valoguess
pnpm install
cp .env.example .env
```

Fill in `.env` with your local PostgreSQL, Redis, auth, and socket server URLs, then push the database schema and start the dev server:

```bash
pnpm exec drizzle-kit push
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Guidelines

- **TypeScript & tests:** keep types strict and make sure `pnpm exec tsc --noEmit && pnpm test` exits cleanly.
- **Styling & themes:** use the existing `vg-*` Tailwind theme tokens so both **dark mode** (default) and **light mode** stay readable.
- **Mobile first:** test changes at both phone (~390px) and desktop widths when editing UI components.
- **Privacy:** never commit `.env` files, API keys, or secrets. Keep party codes hidden by default in UI changes.
- **Focused PRs:** keep each pull request scoped to a single fix or feature.

## Pull Request Workflow

1. Fork the repository and create a branch from `main` (e.g. `fix/mobile-lobby` or `feat/callouts-ui`).
2. Make your changes with clear, concise commit messages.
3. Verify types and tests pass:
   ```bash
   pnpm exec tsc --noEmit && pnpm test
   ```
4. Open a pull request against `main` describing what changed and why. Include screenshots for UI updates (both dark/light or mobile/desktop if relevant).
