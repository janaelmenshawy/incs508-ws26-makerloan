// OWNER: Member 1. Build only inside this folder.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { ROLES } from '../../shared/demoConfig.js'
import { getActiveUser, useDemoStore } from '../../shared/store.js'
import ItemForm from './ItemForm.jsx'
import ItemDetail from './ItemDetail.jsx'

export default function F1Page() {
  const state = useDemoStore()
  const user = getActiveUser(state)
  const items = state.data.items
  const isStaff = user?.role === ROLES.MAKERSPACE_STAFF
  const [view, setView] = useState({ name: 'list' })

    if (view.name === 'form') {
    return <ItemForm itemId={view.itemId} onDone={() => setView({ name: 'list' })} />
  }

      if (view.name === 'detail') {
    return <ItemDetail itemId={view.itemId} onDone={() => setView({ name: 'list' })} />
  }

  return (
    <div>
      <h2>Equipment catalog</h2>
      {isStaff ? (
        <button type="button" onClick={() => setView({ name: 'form', itemId: null })}>
          Add item <RequirementBadge id="R01" />
        </button>
      ) : (
        <p>Only Makerspace staff can create or edit items. Switch the role to "Makerspace staff" to try it.</p>
      )}

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
            <th>Loan type</th>
            <th>Safety-flagged</th>
            <th>Condition <RequirementBadge id="R02" /></th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.name}</td>
              <td>{item.category}</td>
              <td>{item.loanType}</td>
              <td>{item.requiresBriefing ? 'Yes' : 'No'}</td>
              <td>{item.condition}</td>
              <td>
                <button type="button" onClick={() => setView({ name: 'detail', itemId: item.id })}>Details</button>
                {isStaff && (
                  <button type="button" onClick={() => setView({ name: 'form', itemId: item.id })}>Edit</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}