# ValoGuess

Free VALORANT solo & multiplayer browser games at **[valoguess.fun](https://valoguess.fun)**. Play GeoGuessr-style Map Callouts, daily puzzles, or real-time party games with friends — no sign-up required.

## Screenshots

![Home & quick play](public/showcase/home.webp)

![Map Callouts — GeoGuessr for VALORANT](public/showcase/map-callouts.webp)

![Guess the Agent 1v1 board](public/showcase/guess-agent.webp)

**See all 12 mode, Career, and Leaderboard screenshots in [SHOWCASE.md](SHOWCASE.md).**

## Game Modes

### Solo Modes (`1P` — Endless & Daily)

- **[Map Callouts](https://valoguess.fun/map-callouts)** — GeoGuessr for VALORANT: pinpoint 273 official Riot callouts across all 13 maps with Attack/Defend flip, 4× scroll zoom, and 0–5,000 closeness scoring.
- **[Ability Blitz](https://valoguess.fun/ability-blitz)** — Endless ability icon quiz across `C`, `Q`, `E`, and `X` slots with escalating combo multipliers and an HMAC-signed opaque icon proxy.
- **[Kill or Tag?](https://valoguess.fun/kill-or-tag)** — Rapid-fire Patch 9.10+ weapon damage falloff and economy checks with instant math breakdowns after every call.
- **[Imposter](https://valoguess.fun/imposter)** — Spot the 1 agent that breaks a hidden trait shared by the other three (Endless 3-heart streak or shared 5-round Daily at 00:00 UTC).
- **[Daily Casefile](https://valoguess.fun/casefile)** — Ask 4 yes/no clue questions and solve today's secret VALORANT agent in 1 final guess (resets 00:00 UTC).

### Party Modes (`2–10P` — Real-time)

- **[Guess the Agent (`1v1`)](https://valoguess.fun/guess-agent)** — Real-time VALORANT *Guess Who?* across all 30 agents with **Easy**, **Balanced**, **Hard** preset decks or **Freeform** mode for voice chat.
- **[Third Wheel (`3P`, Beta)](https://valoguess.fun/third-wheel)** — One player selects a secret agent and gives unlimited custom clues (or Clue Ideas) while the other two try to guess who it is, with **Stump** & **Split** scoring and clue request nudges.
- **[Callouts (`4–10P`)](https://valoguess.fun/callouts)** — 5×5 Attack vs Defense team word deduction with 245+ VALORANT & VCT words, card visuals, server-masked IGL keycards, Spike instant-loss, and rotated-IGL rematches.

## Features

- **Instant guest play:** pick a nickname and agent avatar (or click straight in from any mode page) with zero sign-up friction.
- **Career stats & active playtime:** tracks per-mode active playtime (AFK-capped server-side), personal bests, streaks, awards, and top 1v1 rival alongside match history.
- **Leaderboard with guest rank previews:** Endless Overall, per-mode Endless, Daily, and Party boards show guests exactly where they would rank before creating an account.
- **Anti-cheat by design:** secret agents and IGL keycards are redacted server-side, Ability Blitz icons use an HMAC-signed proxy, and Solo mutations serialize with Postgres row locks.
- **Private party links & hidden codes:** room codes stay hidden by default on stream and reveal on click.
- **Dark & light tabletop themes:** defaults to dark mode with a sunlit light mode toggle and responsive desktop/mobile layout.

## Architecture & Stack

The web app handles public SEO landing pages, Solo modes, authentication, Career stats, leaderboards, and match history. Real-time parties, game state, turns, and timers run on the companion **[ValoGuess Socket Server](https://github.com/Valoguess/valoguess-socket-server)**.

- **Frontend & Server:** Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Auth:** Better Auth (anonymous guest sessions, Google OAuth, email magic links)
- **Database:** PostgreSQL with Drizzle ORM
- **State:** Zustand
- **Realtime:** Socket.IO client (connects to `valoguess-socket-server` + Redis)

## Local Development

Prerequisites: Node.js 24+, `pnpm`, PostgreSQL, Redis, and a running [ValoGuess Socket Server](https://github.com/Valoguess/valoguess-socket-server).

```bash
git clone https://github.com/Valoguess/valoguess.git
cd valoguess
pnpm install
cp .env.example .env
```

Fill in `.env` with your local database, Redis, auth, and socket server URLs, then push the schema and start the dev server:

```bash
pnpm exec drizzle-kit push
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run typecheck and tests:

```bash
pnpm exec tsc --noEmit && pnpm test
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines and PR workflow.

Good places to contribute:
- New **Map Callouts** adjustments, **Ability Blitz** entries, or **Imposter** traits in `src/lib/solo/`
- New **Callouts** words or categories
- New **Guess the Agent** questions across Easy, Balanced, and Hard decks
- Bug fixes, accessibility improvements, and mobile UI polish

## Community & Links

- **Play:** [valoguess.fun](https://valoguess.fun)
- **Discord:** [discord.gg/tRe56STQd](https://discord.gg/tRe56STQd)
- **X:** [@playvaloguess](https://x.com/playvaloguess)
- **YouTube:** [@playvaloguess](https://youtube.com/@playvaloguess)
- **Email:** playvaloguess@gmail.com
- **Socket Server:** [ValoGuess Socket Server](https://github.com/Valoguess/valoguess-socket-server)

## Disclaimer

ValoGuess is a fan-made community project and is not affiliated with, endorsed by, or sponsored by Riot Games.

## License

[MIT](LICENSE)
