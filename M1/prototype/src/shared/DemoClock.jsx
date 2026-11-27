import { advanceDemoDay, setDemoDate, useDemoClock } from './store.js'

export default function DemoClock() {
  const { date, time } = useDemoClock()

  return (
    <div className="demo-clock">
      <label className="demo-field">
        Demo date
        <input type="date" value={date} max="9999-12-31" onChange={event => setDemoDate(event.target.value)} />
      </label>
      <div className="clock-controls">
        <time className="demo-time" dateTime={time} aria-label={`Demo time ${time}`}>{time}</time>
        <button type="button" className="demo-button" onClick={advanceDemoDay} disabled={date === '9999-12-31'}>+1 day</button>
      </div>
    </div>
  )
}
