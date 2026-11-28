// OWNER: Member 1. Build only inside this folder.
import { useState } from 'react'
import RequirementBadge from '../../shared/RequirementBadge.jsx'
import { BR } from '../../shared/brRules.js'
import { CONDITIONS } from '../../shared/demoConfig.js'
import { updateDemoData, useDemoStore } from '../../shared/store.js'

export default function ItemForm({ itemId, onDone }) {
  const { data } = useDemoStore()
  const existing = itemId ? data.items.find(item => item.id === itemId) : null
  const isEdit = Boolean(existing)

  const [form, setForm] = useState({
    id: existing?.id ?? '',
    name: existing?.name ?? '',
    category: existing?.category ?? '',
    loanType: existing?.loanType ?? BR.BR01.TAKE_HOME,
    requiresBriefing: existing?.requiresBriefing ?? false,
    assetRegisterRef: existing?.assetRegisterRef ?? '',
  })
  const [errors, setErrors] = useState({})

  function change(field, value) {
    setForm(current => ({ ...current, [field]: value }))
  }

  function save(event) {
    event.preventDefault()
    const id = form.id.trim()
    const name = form.name.trim()
    const category = form.category.trim()
    const found = {}

    if (!id) found.id = 'Item ID is required.'
    else if (!isEdit && data.items.some(item => item.id.toLowerCase() === id.toLowerCase())) {
      found.id = `Item ID "${id}" already exists. Item IDs must be unique.`
    }
    if (!name) found.name = 'Name is required.'
    if (!category) found.category = 'Category is required.'

    setErrors(found)
    if (Object.keys(found).length > 0) return

    const saved = {
      ...(existing ?? { condition: CONDITIONS.GOOD, notes: '' }),
      id,
      name,
      category,
      loanType: form.loanType,
      requiresBriefing: form.requiresBriefing,
      assetRegisterRef: form.assetRegisterRef.trim(),
    }

    updateDemoData(current => ({
      items: isEdit
        ? current.items.map(item => (item.id === existing.id ? saved : item))
        : [...current.items, saved],
    }))
    onDone()
  }

  return (
    <form onSubmit={save} noValidate>
      <button type="button" onClick={onDone}>Back to list</button>
      <h2>{isEdit ? `Edit item ${existing.id}` : 'New item'} <RequirementBadge id="R01" /></h2>

      <p>
        <label>
          Item ID<br />
          <input
            value={form.id}
            onChange={event => change('id', event.target.value)}
            disabled={isEdit}
          />
        </label>
        {errors.id && <span role="alert" style={{ color: 'crimson' }}> {errors.id}</span>}
      </p>

      <p>
        <label>
          Name<br />
          <input value={form.name} onChange={event => change('name', event.target.value)} />
        </label>
        {errors.name && <span role="alert" style={{ color: 'crimson' }}> {errors.name}</span>}
      </p>

      <p>
        <label>
          Category<br />
          <input
            list="f1-categories"
            value={form.category}
            onChange={event => change('category', event.target.value)}
          />
        </label>
        <datalist id="f1-categories">
          {[...new Set(data.items.map(item => item.category))].map(category => (
            <option key={category} value={category} />
          ))}
        </datalist>
        {errors.category && <span role="alert" style={{ color: 'crimson' }}> {errors.category}</span>}
      </p>

      <p>
        <label>
          Loan type<br />
          <select value={form.loanType} onChange={event => change('loanType', event.target.value)}>
            <option value={BR.BR01.TAKE_HOME}>{BR.BR01.TAKE_HOME}</option>
            <option value={BR.BR01.MAKERSPACE_ONLY}>{BR.BR01.MAKERSPACE_ONLY}</option>
          </select>
        </label>
      </p>

      <p>
        <label>
          <input
            type="checkbox"
            checked={form.requiresBriefing}
            onChange={event => change('requiresBriefing', event.target.checked)}
          />{' '}
          Safety-flagged (requires a safety briefing)
        </label>
      </p>

      <p>
        <label>
          University asset register number (entered manually) <RequirementBadge id="R03" /><br />
          <input
            value={form.assetRegisterRef}
            onChange={event => change('assetRegisterRef', event.target.value)}
            placeholder="e.g. AR-ITM-001"
          />
        </label>
        <br />
        <small>Type this by hand. It is not synchronized with the university register.</small>
      </p>

      <button type="submit">{isEdit ? 'Save changes' : 'Create item'}</button>
    </form>
  )
}