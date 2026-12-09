// R06: health check page used by an uptime monitor. Target: 99% availability per calendar month,
// excluding maintenance announced 24 h ahead and done between 22:00 and 06:00.
import { useEffect, useState } from 'react'
import { useStore } from '../state/useStore.js'
import { ScreenHeader } from '../ui/components.jsx'

const loadedAt = Date.now()

export default function Health() {
  const { state } = useStore()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const report = {
    status: 'ok',
    version: '1.0.0',
    uptimeSeconds: Math.floor((now - loadedAt) / 1000),
    items: state.items.length,
    stateVersion: state.version,
    availabilityTarget: '99% per calendar month (R06)',
  }
  return (
    <section className="card">
      <ScreenHeader title="Health check" reqs="R06">
        An uptime monitor polls this page. Planned maintenance is announced 24 hours ahead and done between 22:00 and 06:00.
      </ScreenHeader>
      <p className="health-ok">Status: OK</p>
      <pre className="code">{JSON.stringify(report, null, 2)}</pre>
    </section>
  )
}
