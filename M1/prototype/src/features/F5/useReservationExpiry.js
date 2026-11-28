// OWNER: Member 5. Marks uncollected reservations as Expired once the demo clock passes the BR04 deadline.
// Call this hook once in a component that is always mounted (F5Page now; ask Member 6/7 to add it to App.jsx too).
import { useEffect } from 'react'
import { RESERVATION_STATUSES } from '../../shared/demoConfig.js'
import { updateDemoData, useDemoClock, useDemoStore } from '../../shared/store.js'
import { getExpiredReservations, isReservationExpired } from './f5Logic.js'

export default function useReservationExpiry() {
  const { data } = useDemoStore()
  const { now } = useDemoClock()

  useEffect(() => {
    if (getExpiredReservations(data.reservations, now).length === 0) return
    updateDemoData(({ reservations }) => ({
      reservations: reservations.map(reservation => isReservationExpired(reservation, now)
        ? { ...reservation, status: RESERVATION_STATUSES.EXPIRED }
        : reservation),
    }))
  }, [data.reservations, now])
}