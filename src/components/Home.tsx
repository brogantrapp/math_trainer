import { pace, type Session, type Settings } from '../game'
import { BrandMark, Icon } from './Icons'

function dateLabel(value: number) {
  const date = new Date(value)
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
  if (date.getFullYear() !== new Date().getFullYear()) options.year = 'numeric'
  return new Intl.DateTimeFormat(undefined, options).format(date)
}

type HomeProps = {
  settings: Settings
  sessions: Session[]
  theme: 'light' | 'dark'
  sound: boolean
  onStart: () => void
  onOptions: () => void
  onTheme: () => void
  onSound: () => void
}

export default function Home({ settings, sessions, theme, sound, onStart, onOptions, onTheme, onSound }: HomeProps) {
  return <main className="home">
    <div className="home-top">
      <button type="button" className="icon-button" aria-label={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound} onClick={onSound}><Icon name={sound ? 'sound' : 'mute'} size={19} /></button>
      <button type="button" className="icon-button" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={onTheme}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={19} /></button>
    </div>
    <h1 className="home-brand"><BrandMark size={40} />numi</h1>
    <div className="home-actions">
      <button type="button" className="action primary" onClick={onStart}>start game</button>
      <button type="button" className="action secondary" onClick={onOptions}>game options</button>
    </div>
    <p className="home-summary">{settings.operation} · {settings.duration}s · {settings.difficulty}</p>
    <section className="history" aria-labelledby="history-title">
      <h2 id="history-title">previous games</h2>
      {sessions.length ? <ul>{sessions.map(session => <li key={session.id} className="game-row">
        <div><p className="game-score">score: {session.solved.length}</p><p className="game-rate">rate: {pace(session)} / min</p></div>
        <time className="game-date" dateTime={new Date(session.date).toISOString()}>{dateLabel(session.date)}</time>
      </li>)}</ul> : <p className="history-empty">no games yet</p>}
    </section>
  </main>
}
