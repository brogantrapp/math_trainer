import type { RefObject } from 'react'
import { pace, SYMBOLS, toSession, type Game } from '../game'
import { BrandMark, Icon } from './Icons'

type GameScreenProps = {
  game: Game
  remaining: number
  pressed: string | null
  inputRef: RefObject<HTMLInputElement | null>
  onInput: (value: string) => void
  onKey: (key: string) => void
  onResume: () => void
  onQuit: () => void
  onRestart: () => void
  onHome: () => void
}

// The last row leaves its first cell empty, so 0 sits under 5 like a phone dial pad.
const KEYS: ({ key: string; label: string } | null)[] = [
  ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(key => ({ key, label: key })),
  null,
  { key: '0', label: '0' },
  { key: 'Backspace', label: 'Delete last digit' },
]

export default function GameScreen({ game, remaining, pressed, inputRef, onInput, onKey, onResume, onQuit, onRestart, onHome }: GameScreenProps) {
  const { phase, question } = game
  const active = phase === 'ready' || phase === 'running'
  const seconds = Math.ceil(remaining / 1000)
  return <main className="game">
    <div className="game-top">
      <span className="game-brand"><BrandMark size={22} />numi</span>
      <button type="button" className="close-button" aria-label="Quit game" onClick={onQuit}><Icon name="close" size={18} /></button>
    </div>
    <div className="game-main">
      <p className="stat" role="timer" aria-label={`${seconds} seconds left`}>time: {seconds}</p>
      <p className="stat" aria-live="polite">score: {game.solved.length}</p>
      {phase === 'finished' && <p className="stat">rate: {pace(toSession(game))} / min</p>}
      {active && <>
        <p className="equation" key={`${game.id}-${game.solved.length}`} aria-live="polite">{question.a} <span>{SYMBOLS[question.operator]}</span> {question.b}</p>
        <input ref={inputRef} className={`answer ${game.incorrect ? 'answer-wrong' : ''}`} type="text" inputMode="none" aria-label="Answer" placeholder="answer" value={game.answer} onChange={event => onInput(event.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} maxLength={6} />
      </>}
      {phase === 'paused' && <div className="game-actions"><button type="button" className="action primary" onClick={onResume}>resume</button><button type="button" className="action secondary" onClick={onQuit}>quit</button></div>}
      {phase === 'finished' && <div className="game-actions"><button type="button" className="action primary" onClick={onRestart}>play again</button><button type="button" className="action secondary" onClick={onHome}>home</button></div>}
    </div>
    <div className={`keypad ${active ? '' : 'keypad-idle'}`} role="group" aria-label="Number pad">
      {KEYS.map(cell => cell === null ? <span key="gap" />
        : <button type="button" key={cell.key} className={`key ${pressed === cell.key ? 'key-pressed' : ''}`} aria-label={cell.label} disabled={!active} onMouseDown={event => event.preventDefault()} onClick={() => onKey(cell.key)}>
          {cell.key === 'Backspace' ? <Icon name="delete" size={24} /> : cell.key}
        </button>)}
    </div>
    <span className="visually-hidden">{phase === 'paused' ? 'Game paused.' : phase === 'finished' ? 'Time is up.' : ''}</span>
  </main>
}
