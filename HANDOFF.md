# numi — project handoff

This is the simplified version: a black home screen with **start game**, **game options**, and **previous games**, plus a game screen containing only the logo, close button, time, score, equation, answer box, and keypad.

## Run it

Requires Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open the local address printed by Vite.

## Build it

```sh
npm run build
```

The production website is generated in `dist/`. Copy the entire `dist/` directory to your static host, including `dist/fonts/` and `dist/favicon.svg`. No backend, database, API keys, or environment variables are required.

## Source files

```text
index.html                         HTML entry point and initial theme
package.json                       Dependencies and npm scripts
package-lock.json                  Locked dependency versions
tsconfig.json                      TypeScript configuration
vite.config.ts                     Vite and single-file build configuration

src/main.tsx                       React entry point
src/App.tsx                        Screen flow, timer, input, sound, and persistence
src/game.ts                        Arithmetic generator and game state machine
src/index.css                      Black/light themes and all responsive styling

src/components/Home.tsx            Home screen and previous games
src/components/GameScreen.tsx      Equation, answer box, and phone-style keypad
src/components/Options.tsx         Operation, duration, and difficulty options
src/components/Modal.tsx           Accessible options dialog
src/components/Icons.tsx           Interface icons and numi brand mark

public/favicon.svg                 Browser icon
public/fonts/                      Locally hosted fonts and their licenses

tests/game.test.mjs                Arithmetic and game-state regression tests
README.md                          Product notes
HANDOFF.md                         This file
```

`src/utils/cn.ts` is an unused utility from the original starter and is not required by the app.

## Checks

```sh
npx tsc --noEmit
node --test tests/game.test.mjs
```

## Copying the project

Copy all source files above. You do not need to copy `node_modules/`; recreate it with `npm install`. You also do not need to copy `dist/` if you plan to run `npm run build` yourself.

Theme, sound, game options, and up to 100 finished games are stored in the browser's local storage. Clearing site data resets them.
