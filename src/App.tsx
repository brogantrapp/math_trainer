import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import GameScreen from './components/GameScreen'
import Home from './components/Home'
import Options from './components/Options'
import { gameReducer, loadHistory, loadSettings, newGame, readSaved, save, timeLeft, toSession, type Session } from './game'

export default function App() {
  const [settings, setSettings] = useState(loadSettings)
  const [game, dispatch] = useReducer(gameReducer, settings, newGame)
  const [view, setView] = useState<'home' | 'game'>('home')
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  const [sound, setSound] = useState(() => readSaved<boolean>('sound', false) === true)
  const [history, setHistory] = useState(loadHistory)
  const [now, setNow] = useState(Date.now)
  const [pressed, setPressed] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const keyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff')
    save('appearance', theme)
  }, [theme])
  useEffect(() => { save('settings', settings) }, [settings])
  useEffect(() => { save('sound', sound) }, [sound])
  useEffect(() => { save('history', history) }, [history])

  const chime = useCallback(() => {
    try {
      const ctx = audio.current ?? new AudioContext()
      audio.current = ctx
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(660, ctx.currentTime)
      oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.055)
      gain.gain.setValueAtTime(.0001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(.045, ctx.currentTime + .012)
      gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .16)
      oscillator.connect(gain)
      gain.connect(ctx.destination)
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
      oscillator.start()
      oscillator.stop(ctx.currentTime + .17)
    } catch { /* Audio is optional on devices that restrict playback. */ }
  }, [])

  const lastScore = useRef(0)
  useEffect(() => {
    if (sound && game.solved.length > lastScore.current) chime()
    lastScore.current = game.solved.length
  }, [game.solved.length, sound, chime])

  useEffect(() => {
    if (game.phase !== 'running') return
    const deadline = game.activeSince + game.remainingMs
    let timeout: ReturnType<typeof setTimeout>
    // Align updates with the countdown instead of polling between visible ticks.
    const tick = () => {
      const timestamp = Date.now()
      const remaining = deadline - timestamp
      setNow(timestamp)
      if (remaining <= 0) dispatch({ type: 'finish', now: timestamp })
      else timeout = setTimeout(tick, remaining % 1000 || 1000)
    }
    tick()
    return () => clearTimeout(timeout)
  }, [game.phase, game.activeSince, game.remainingMs, game.id])

  useEffect(() => {
    const onHidden = () => { if (document.hidden) dispatch({ type: 'pause', now: Date.now() }) }
    document.addEventListener('visibilitychange', onHidden)
    return () => document.removeEventListener('visibilitychange', onHidden)
  }, [])

  const archive = useCallback((session: Session) => setHistory(previous => previous.some(s => s.id === session.id) ? previous : [session, ...previous].slice(0, 100)), [])
  useEffect(() => { if (game.phase === 'finished') archive(toSession(game)) }, [game, archive])

  useEffect(() => {
    const playing = view === 'game' && (game.phase === 'ready' || game.phase === 'running')
    if (playing && window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
  }, [view, game.phase, game.id])

  useEffect(() => () => {
    if (keyTimeout.current) clearTimeout(keyTimeout.current)
    if (audio.current) void audio.current.close().catch(() => {})
  }, [])

  function reset() {
    setNow(Date.now())
    dispatch({ type: 'reset', settings })
  }
  function start() {
    reset()
    setView('game')
  }
  function quit() {
    reset()
    setView('home')
  }
  function keyFeedback(key: string) {
    if (keyTimeout.current) clearTimeout(keyTimeout.current)
    setPressed(key)
    keyTimeout.current = setTimeout(() => setPressed(null), 115)
  }
  function updateAnswer(value: string) {
    if (!/^\d{0,6}$/.test(value)) return
    const timestamp = Date.now()
    setNow(timestamp)
    dispatch({ type: 'input', value, now: timestamp })
  }
  function pressKey(key: string) {
    if (game.phase !== 'running' && game.phase !== 'ready') return
    keyFeedback(key)
    if (key === 'Enter') dispatch({ type: 'check' })
    else if (key === 'Backspace') updateAnswer(game.answer.slice(0, -1))
    else if (/^\d$/.test(key)) updateAnswer(game.answer + key)
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (view !== 'game' || optionsOpen || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return
      if (event.key === 'Escape' && (game.phase === 'running' || game.phase === 'paused')) {
        event.preventDefault()
        dispatch({ type: game.phase === 'running' ? 'pause' : 'resume', now: Date.now() })
        return
      }
      if (game.phase !== 'ready' && game.phase !== 'running') return
      const target = event.target as HTMLElement
      if (target.tagName === 'BUTTON' && event.key === 'Enter') return
      if (target === inputRef.current && (/^\d$/.test(event.key) || event.key === 'Backspace')) {
        keyFeedback(event.key)
        return
      }
      if (/^\d$/.test(event.key) || event.key === 'Backspace' || event.key === 'Enter') {
        event.preventDefault()
        pressKey(event.key)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  return view === 'game'
    ? <GameScreen game={game} remaining={timeLeft(game, now)} pressed={pressed} inputRef={inputRef} onInput={updateAnswer} onKey={pressKey} onResume={() => dispatch({ type: 'resume', now: Date.now() })} onQuit={quit} onRestart={start} onHome={quit} />
    : <>
      <Home settings={settings} sessions={history} theme={theme} sound={sound} onStart={start} onOptions={() => setOptionsOpen(true)} onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} onSound={() => { if (!sound) chime(); setSound(!sound) }} />
      {optionsOpen && <Options settings={settings} onChange={setSettings} onClose={() => setOptionsOpen(false)} />}
    </>
}
