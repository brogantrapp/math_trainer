# numi

A minimalist, phone-first mental math trainer made with React, TypeScript, Vite, and Tailwind CSS. The interface is black by default, with a light theme available from the home screen.

## Practice

The home screen has two buttons: **start game** and **game options**. A game shows only the time, the score, the equation, an answer box, and a number pad.

Type an answer or tap the number pad. The first digit starts the timer, and a correct answer immediately advances to the next equation. Practice addition, subtraction, multiplication, division, or a mix of all four.

Game options set the operation, a 30-, 60-, or 120-second round, and one of three difficulty levels. Subtraction answers are nonnegative, and division answers are whole numbers. A game pauses when the page is hidden, and Escape pauses or resumes on a keyboard. Quitting a game with the close button returns home; finished rounds are saved.

Theme, optional sound, practice settings, and the last 100 finished rounds are stored locally on the device. No account or backend is required. Fonts are served locally.

## Development

```sh
npm install
npm run dev
```

## Verification

```sh
node --test tests/game.test.mjs
npx tsc --noEmit
npm run build
```

The application entry point is `src/App.tsx`. The arithmetic generator and session state machine are in `src/game.ts`. Production output is written to `dist/`.
