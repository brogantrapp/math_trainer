export type Operator = 'addition' | 'subtraction' | 'multiplication' | 'division'
export type Operation = 'mixed' | Operator
export type Difficulty = 'easy' | 'standard' | 'challenge'
export type Settings = { operation: Operation; duration: 30 | 60 | 120; difficulty: Difficulty }
export type Question = { a: number; b: number; operator: Operator; answer: number }
export type SolvedQuestion = Question & { elapsedMs: number }
export type Phase = 'ready' | 'running' | 'paused' | 'finished'
export type Session = { id: string; date: number; settings: Settings; elapsedMs: number; solved: SolvedQuestion[]; mistakes: number }
export type Game = {
  id: string
  phase: Phase
  settings: Settings
  question: Question
  answer: string
  solved: SolvedQuestion[]
  mistakes: number
  incorrect: boolean
  remainingMs: number
  activeSince: number
  questionAt: number
  endedAt: number
}

export const DEFAULT_SETTINGS: Settings = { operation: 'mixed', duration: 60, difficulty: 'standard' }
export const OPERATORS: Operator[] = ['addition', 'subtraction', 'multiplication', 'division']
export const SYMBOLS: Record<Operator, string> = { addition: '+', subtraction: '\u2212', multiplication: '\u00d7', division: '\u00f7' }
const random = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

export function readSaved<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(`numi.${key}`)
    return item === null ? fallback : JSON.parse(item) as T
  } catch { return fallback }
}

export function save(key: string, value: unknown) {
  try { localStorage.setItem(`numi.${key}`, JSON.stringify(value)) } catch { /* Practice still works without browser storage. */ }
}

export function loadSettings(): Settings {
  const s = readSaved<Partial<Settings> | null>('settings', null)
  return {
    operation: s?.operation && ['mixed', ...OPERATORS].includes(s.operation) ? s.operation : 'mixed',
    duration: s?.duration && [30, 60, 120].includes(s.duration) ? s.duration : 60,
    difficulty: s?.difficulty && ['easy', 'standard', 'challenge'].includes(s.difficulty) ? s.difficulty : 'standard',
  }
}

export function makeQuestion(settings: Settings, previous?: Question): Question {
  let question: Question
  let tries = 0
  do {
    const operator = settings.operation === 'mixed' ? OPERATORS[random(0, 3)] : settings.operation
    const level = settings.difficulty
    const smallMax = level === 'easy' ? 10 : level === 'standard' ? 49 : 199
    const factorMax = level === 'easy' ? 5 : level === 'standard' ? 12 : 24
    let a = random(level === 'easy' ? 1 : 10, smallMax)
    let b = random(level === 'easy' ? 1 : 6, smallMax)
    let answer = a + b
    if (operator === 'subtraction') {
      if (b > a) [a, b] = [b, a]
      answer = a - b
    } else if (operator === 'multiplication' || operator === 'division') {
      a = random(2, factorMax)
      b = random(2, factorMax)
      answer = a * b
      // Generate division from its factors so every answer is a whole number.
      if (operator === 'division') [a, answer] = [answer, a]
    }
    question = { a, b, operator, answer }
    tries++
  } while (previous && question.a === previous.a && question.b === previous.b && question.operator === previous.operator && tries < 10)
  return question
}

export function newGame(settings: Settings): Game {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
    phase: 'ready', settings: { ...settings },
    question: makeQuestion(settings),
    answer: '', solved: [], mistakes: 0, incorrect: false,
    remainingMs: settings.duration * 1000, activeSince: 0, questionAt: 0, endedAt: 0,
  }
}

export function timeLeft(game: Game, now: number) {
  return Math.max(0, game.remainingMs - (game.phase === 'running' ? Math.max(0, now - game.activeSince) : 0))
}

export type Action =
  | { type: 'input'; value: string; now: number }
  | { type: 'check' }
  | { type: 'pause' | 'resume' | 'finish'; now: number }
  | { type: 'reset'; settings: Settings }

export function gameReducer(game: Game, action: Action): Game {
  if (action.type === 'reset') return newGame(action.settings)
  if (action.type === 'pause') {
    if (game.phase !== 'running') return game
    const remainingMs = timeLeft(game, action.now)
    return { ...game, phase: remainingMs > 0 ? 'paused' : 'finished', remainingMs, endedAt: action.now, activeSince: 0 }
  }
  if (action.type === 'resume') return game.phase === 'paused' ? { ...game, phase: 'running', activeSince: action.now } : game
  if (action.type === 'finish') {
    if (game.phase !== 'running' && game.phase !== 'paused') return game
    return { ...game, remainingMs: timeLeft(game, action.now), phase: 'finished', activeSince: 0, endedAt: action.now, incorrect: false }
  }
  if (game.phase !== 'ready' && game.phase !== 'running') return game
  if (action.type === 'check') {
    // A wrong answer is cleared so the next digit starts a fresh attempt.
    return game.answer && !game.incorrect ? { ...game, answer: '', incorrect: true, mistakes: game.mistakes + 1 } : game
  }
  if (action.type !== 'input') return game
  if (!/^\d{0,6}$/.test(action.value)) return game
  if (game.phase === 'ready' && !action.value) return game
  const remaining = timeLeft(game, action.now)
  if (remaining <= 0) return { ...game, remainingMs: 0, phase: 'finished', activeSince: 0, endedAt: action.now }
  const next: Game = { ...game, phase: 'running', answer: action.value, incorrect: false, activeSince: game.phase === 'ready' ? action.now : game.activeSince }
  if (action.value !== '' && Number(action.value) === game.question.answer) {
    const elapsed = game.settings.duration * 1000 - remaining
    return { ...next, answer: '', solved: [...game.solved, { ...game.question, elapsedMs: elapsed - game.questionAt }], questionAt: elapsed, question: makeQuestion(game.settings, game.question) }
  }
  return next
}

export function toSession(game: Game): Session {
  return { id: game.id, settings: game.settings, date: game.endedAt || Date.now(), elapsedMs: Math.max(1000, game.settings.duration * 1000 - game.remainingMs), solved: game.solved, mistakes: game.mistakes }
}

export function clockText(ms: number) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000)
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
}

export function pace(session: Session) {
  return Math.round(session.solved.length * 60000 / Math.max(1000, session.elapsedMs))
}

export function loadHistory(): Session[] {
  const items = readSaved<Session[]>('history', [])
  return Array.isArray(items) ? items.filter(s => s && typeof s.id === 'string' && typeof s.date === 'number' && s.settings && Array.isArray(s.solved) && Number.isFinite(s.elapsedMs)) : []
}