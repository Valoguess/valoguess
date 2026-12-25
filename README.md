# ValoGuess

Free, real-time multiplayer VALORANT party games in your browser at **[valoguess.fun](https://valoguess.fun)**. Create a table, share a private link, and jump straight in as a guest with no sign-up required.

## Screenshots

![Home & quick play](public/showcase/home.webp)

![Guess the Agent 1v1 board](public/showcase/guess-agent.webp)

![Callouts 5×5 board](public/showcase/callouts.webp)

## Game Modes

### Guess the Agent (`1v1`)
A fast VALORANT take on *Guess Who?*:
- Full 30-agent roster with a tactile stamp-out board.
- **Easy**, **Balanced**, and **Hard** preset question decks, or **Freeform** mode for voice chat.
- Configurable turn timers, live series scoring, and instant rematches.

### Callouts (`4–10 players`)
A 5×5 Attack vs Defense team word-deduction game built for squads and watch parties:
- 245+ words spanning Agents, Maps, Weapons, Abilities, Terms, and an optional VCT esports pack.
- Card visuals for agents, maps, weapons, and abilities.
- Server-masked IGL keycards (no peeking), Spike instant-loss, optional turn timers, and rotated-IGL rematches.

## Features

- **Instant guest play:** pick a nickname and agent avatar and start a room in seconds.
- **Private party links & hidden codes:** room codes stay hidden by default on stream and reveal on click.
- **Host-synced lobbies:** the host's selected game mode and settings sync across everyone in the party.
- **Optional accounts:** sign in with Google or email magic link to save match history, pick a unique username, and customize your banner and tagline.
- **Dark & light tabletop themes:** defaults to dark mode with a built-in light mode toggle.
- **Desktop & mobile friendly:** designed to work smoothly on PC, tablet, and phone.

## Architecture & Stack

The web app handles public landing pages, authentication, match history, and profile settings. Real-time parties, game state, turns, and timers run on the companion **[ValoGuess Socket Server](https://github.com/Valoguess/valoguess-socket-server)**.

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

## Contributing

Contributions are welcome! Whether it's bug fixes, balance tweaks, new content, or new game modes, feel free to open an issue or send a pull request.

Good places to contribute:
- New **Callouts** words or categories
- New **Guess the Agent** questions across Easy, Balanced, and Hard decks
- Bug fixes, accessibility improvements, and mobile UI polish
- Ideas or prototypes for new VALORANT party game modes

Workflow:
1. Fork the repository and create a branch from `main`.
2. Make your changes and run `pnpm exec tsc --noEmit` to make sure types pass.
3. Open a pull request with a clear description of what changed and why.

## Related Repository

- [ValoGuess Socket Server](https://github.com/Valoguess/valoguess-socket-server) — real-time Socket.IO backend handling parties, game logic, timers, and Redis state.

## Disclaimer

ValoGuess is a fan-made community project and is not affiliated with, endorsed by, or sponsored by Riot Games.

## License

[MIT](LICENSE)
