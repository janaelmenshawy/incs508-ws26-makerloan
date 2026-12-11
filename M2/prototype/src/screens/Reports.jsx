// F6 Semester reports (R16–R22): manager-only period picker, four reports, CSV export, no borrower PII.
import { useState } from 'react'
import {
  canAccessReports,
  demandReport,
  demandReportCsv,
  isValidPeriod,
  lostAndDamagedReport,
  lostAndDamagedReportCsv,
  overdueReport,
  overdueReportCsv,
  usageReport,
  usageReportCsv,
} from '../domain/reports.js'
import { useStore } from '../state/useStore.js'
import { Field, Req, ScreenHeader, StatusPill } from '../ui/components.jsx'

function downloadCsv(filename, csvText) {
  const url = URL.createObjectURL(new Blob([csvText], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Reports({ user }) {
  const { state } = useStore()
  const [startDate, setStartDate] = useState('2026-11-01')
  const [endDate, setEndDate] = useState('2026-12-31')

  if (!canAccessReports(user)) {
    return (
      <section>
        <p role="alert" className="notice error">Not allowed: only the manager can open Reports (R16).</p>
      </section>
    )
  }

  const period = { startDate, endDate }
  const valid = isValidPeriod(period)
  const usage = valid ? usageReport(state, period) : { weeks: [], rows: [] }
  const demand = valid ? demandReport(state, period) : []
  const overdue = valid ? overdueReport(state, period) : []
  const lostDamaged = valid ? lostAndDamagedReport(state, period) : []

  return (
    <section>
      <ScreenHeader title="Semester reports" reqs="R16 R22">
        Usage, demand, overdue and lost-and-damaged reports for a chosen period. No borrower names or university IDs appear in any report or CSV file.
      </ScreenHeader>

      <div className="card">
        <div className="toolbar">
          <Field label="Start date">
            <input type="date" aria-label="Start date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </Field>
          <Field label="End date">
            <input type="date" aria-label="End date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </Field>
        </div>
        {!valid && (
          <p role="alert" className="notice error">Pick a valid report period where start date is on or before end date (R16).</p>
        )}
      </div>

      {valid && (
        <>
          <div className="card">
            <div className="report-head">
              <h3>Usage report <Req ids="R17" /></h3>
              <button
                type="button"
                className="primary"
                onClick={() => downloadCsv(`makerloan-usage-${startDate}-to-${endDate}.csv`, usageReportCsv(usage))}
              >
                Export CSV <Req ids="R21" />
              </button>
            </div>
            <p className="muted small">Check-outs per category in each calendar week of the report period, and in total.</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    {usage.weeks.map(w => <th key={w} className="mono">{w}</th>)}
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {usage.rows.map(r => (
                    <tr key={r.category}>
                      <td>{r.category}</td>
                      {usage.weeks.map(w => <td key={w}>{r.byWeek[w]}</td>)}
                      <td><strong>{r.total}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="report-head">
              <h3>Demand report <Req ids="R18" /></h3>
              <button
                type="button"
                className="primary"
                onClick={() => downloadCsv(`makerloan-demand-${startDate}-to-${endDate}.csv`, demandReportCsv(demand))}
              >
                Export CSV <Req ids="R21" />
              </button>
            </div>
            <p className="muted small">Items ranked by reservations and check-outs in the report period (highest first; a collected reservation counts once).</p>
            {demand.length === 0 ? (
              <p className="muted small">No reservations or check-outs in this report period.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Rank</th><th>Item ID</th><th>Name</th><th>Category</th><th>Count</th></tr>
                  </thead>
                  <tbody>
                    {demand.map(r => (
                      <tr key={r.itemId}>
                        <td>{r.rank}</td>
                        <td className="mono">{r.itemId}</td>
                        <td>{r.name}</td>
                        <td>{r.category}</td>
                        <td><strong>{r.count}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <div className="report-head">
              <h3>Overdue report <Req ids="R19" /></h3>
              <button
                type="button"
                className="primary"
                onClick={() => downloadCsv(`makerloan-overdue-${startDate}-to-${endDate}.csv`, overdueReportCsv(overdue))}
              >
                Export CSV <Req ids="R21" />
              </button>
            </div>
            <p className="muted small">Loans due in the report period per category, how many came back late, and how many are still out.</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Category</th><th>Loans due</th><th>Returned late</th><th>Still out</th></tr>
                </thead>
                <tbody>
                  {overdue.map(r => (
                    <tr key={r.category}>
                      <td>{r.category}</td>
                      <td>{r.due}</td>
                      <td>{r.returnedLate}</td>
                      <td>{r.stillOut}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="report-head">
              <h3>Lost-and-damaged report <Req ids="R20" /></h3>
              <button
                type="button"
                className="primary"
                onClick={() => downloadCsv(`makerloan-lost-and-damaged-${startDate}-to-${endDate}.csv`, lostAndDamagedReportCsv(lostDamaged))}
              >
                Export CSV <Req ids="R21" />
              </button>
            </div>
            <p className="muted small">Items that became Lost (R11) or Out of service (R08) during the report period, with finance asset numbers and check-in notes.</p>
            {lostDamaged.length === 0 ? (
              <p className="muted small">No items became Lost or Out of service in this report period.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Item ID</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Finance asset number</th>
                      <th>New status</th>
                      <th>Date changed</th>
                      <th>Check-in note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lostDamaged.map((r, i) => (
                      <tr key={`${r.itemId}-${r.changedOn}-${r.newStatus}-${i}`}>
                        <td className="mono">{r.itemId}</td>
                        <td>{r.name}</td>
                        <td>{r.category}</td>
                        <td className="mono">{r.assetNumber}</td>
                        <td><StatusPill status={r.newStatus} /></td>
                        <td className="mono">{r.changedOn}</td>
                        <td>{r.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
