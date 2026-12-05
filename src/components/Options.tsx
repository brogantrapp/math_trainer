import { OPERATORS, SYMBOLS, type Difficulty, type Operation, type Settings } from '../game'
import Modal from './Modal'

const DURATIONS = [30, 60, 120] as const
const DIFFICULTIES: Difficulty[] = ['easy', 'standard', 'challenge']

export default function Options({ settings, onChange, onClose }: { settings: Settings; onChange: (settings: Settings) => void; onClose: () => void }) {
  return <Modal title="game options" onClose={onClose}>
    <fieldset className="option">
      <legend>operation</legend>
      <div className="segment segment-five">
        {(['mixed', ...OPERATORS] as Operation[]).map(operation => <button type="button" key={operation} aria-pressed={settings.operation === operation} aria-label={operation === 'mixed' ? 'Mixed operations' : operation} onClick={() => onChange({ ...settings, operation })}>{operation === 'mixed' ? 'mixed' : SYMBOLS[operation]}</button>)}
      </div>
    </fieldset>
    <fieldset className="option">
      <legend>duration</legend>
      <div className="segment segment-three">
        {DURATIONS.map(duration => <button type="button" key={duration} aria-pressed={settings.duration === duration} aria-label={`${duration} seconds`} onClick={() => onChange({ ...settings, duration })}>{duration}s</button>)}
      </div>
    </fieldset>
    <fieldset className="option">
      <legend>difficulty</legend>
      <div className="segment segment-three">
        {DIFFICULTIES.map(difficulty => <button type="button" key={difficulty} aria-pressed={settings.difficulty === difficulty} onClick={() => onChange({ ...settings, difficulty })}>{difficulty}</button>)}
      </div>
    </fieldset>
    <button type="button" className="action primary action-full" onClick={onClose}>done</button>
  </Modal>
}
