import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import ts from 'typescript'

const source = await readFile(new URL('../src/game.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
})
const { clockText, DEFAULT_SETTINGS, gameReducer, makeQuestion, newGame, OPERATORS, pace, timeLeft, toSession } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

test('all operations and difficulties generate correct, nonnegative integer answers', () => {
  for (const difficulty of ['easy', 'standard', 'challenge']) {
    for (const operation of [...OPERATORS, 'mixed']) {
      for (let index = 0; index < 200; index++) {
        const q = makeQuestion({ ...DEFAULT_SETTINGS, difficulty, operation })
        const result = { addition: q.a + q.b, subtraction: q.a - q.b, multiplication: q.a * q.b, division: q.a / q.b }[q.operator]
        assert.equal(q.answer, result)
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0)
        if (operation !== 'mixed') assert.equal(q.operator, operation)
      }
    }
  }
})

test('the countdown waits for the first valid digit', () => {
  const game = newGame(DEFAULT_SETTINGS)
  for (const value of ['', 'a', '-1', '1.2', '1234567']) {
    assert.equal(gameReducer(game, { type: 'input', value, now: 10000 }), game)
  }
  assert.equal(timeLeft(game, 900000), 60000)
  const running = gameReducer(game, { type: 'input', value: '4', now: 1000 })
  assert.equal(running.phase, 'running')
  assert.equal(timeLeft(running, 2500), 58500)
})

test('correct answers are recorded and advance without pressing enter', () => {
  let game = newGame(DEFAULT_SETTINGS)
  const answer = String(game.question.answer)
  game = gameReducer(game, { type: 'input', value: answer[0], now: 1000 })
  if (answer.length > 1) game = gameReducer(game, { type: 'input', value: answer, now: 1800 })
  assert.equal(game.solved.length, 1)
  assert.equal(game.solved[0].answer, Number(answer))
  assert.equal(game.solved[0].elapsedMs, answer.length > 1 ? 800 : 0)
  assert.equal(game.answer, '')
  assert.equal(game.incorrect, false)
})

test('checking an incorrect answer clears it and counts one mistake', () => {
  let game = newGame(DEFAULT_SETTINGS)
  const answer = String(game.question.answer)
  game = gameReducer(game, { type: 'input', value: String(game.question.answer + 1), now: 1000 })
  assert.equal(game.mistakes, 0)
  game = gameReducer(game, { type: 'check' })
  assert.equal(game.incorrect, true)
  assert.equal(game.mistakes, 1)
  assert.equal(game.answer, '')
  assert.equal(gameReducer(game, { type: 'check' }).mistakes, 1)
  game = gameReducer(game, { type: 'input', value: answer, now: 2500 })
  assert.equal(game.solved.length, 1)
  assert.equal(game.incorrect, false)
})

test('pausing preserves time and ignores input; resuming uses a new deadline', () => {
  let game = gameReducer(newGame(DEFAULT_SETTINGS), { type: 'input', value: '4', now: 1000 })
  game = gameReducer(game, { type: 'pause', now: 4000 })
  assert.equal(timeLeft(game, 94000), 57000)
  assert.equal(gameReducer(game, { type: 'input', value: '42', now: 94000 }), game)
  game = gameReducer(game, { type: 'resume', now: 99000 })
  assert.equal(timeLeft(game, 100000), 56000)
})

test('an answer after the deadline cannot be scored', () => {
  let game = newGame(DEFAULT_SETTINGS)
  const answer = String(game.question.answer)
  // Standard difficulty never produces 1 as an answer, so this starts the clock without scoring.
  game = gameReducer(game, { type: 'input', value: '1', now: 1000 })
  assert.equal(game.solved.length, 0)
  game = gameReducer(game, { type: 'input', value: answer, now: 61001 })
  assert.equal(game.phase, 'finished')
  assert.equal(game.remainingMs, 0)
  assert.equal(game.solved.length, 0)
  assert.equal(gameReducer(game, { type: 'input', value: answer, now: 62000 }), game)
})

test('session summaries use actual practice time, excluding pauses', () => {
  let game = newGame(DEFAULT_SETTINGS)
  game = gameReducer(game, { type: 'input', value: String(game.question.answer), now: 1000 })
  game = gameReducer(game, { type: 'pause', now: 11000 })
  game = gameReducer(game, { type: 'finish', now: 71000 })
  const session = toSession(game)
  assert.equal(session.solved.length, 1)
  assert.equal(session.elapsedMs, 10000)
  assert.equal(pace(session), 6)
  assert.equal(clockText(session.elapsedMs), '00:10')
})

test('new sessions respect the chosen settings and clear the score', () => {
  const settings = { operation: 'division', difficulty: 'challenge', duration: 30 }
  const game = gameReducer(newGame(DEFAULT_SETTINGS), { type: 'reset', settings })
  assert.equal(game.phase, 'ready')
  assert.equal(game.question.operator, 'division')
  assert.equal(game.remainingMs, 30000)
  assert.equal(game.solved.length, 0)
  assert.deepEqual(game.settings, settings)
})
