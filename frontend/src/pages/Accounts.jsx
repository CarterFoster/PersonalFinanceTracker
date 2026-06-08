import { useState, useEffect } from 'react'
import { accountsApi } from '../api/client'
import Modal from '../components/Modal'

const ACCOUNT_TYPES = ['CHECKING', 'SAVINGS', 'CREDIT_CARD', 'CASH', 'INVESTMENT']
const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

const blankForm = { name: '', type: 'CHECKING', initialBalance: '', currency: 'USD' }

export default function Accounts() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  useEffect(() => { load() }, [])

  function load() {
    setLoading(true)
    accountsApi.list()
      .then((data) => { setAccounts(data); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }

  function openCreate() {
    setEditing(null)
    setForm(blankForm)
    setFormError(null)
    setModal(true)
  }

  function openEdit(acc) {
    setEditing(acc)
    setForm({ name: acc.name, type: acc.type, initialBalance: '', currency: acc.currency || 'USD' })
    setFormError(null)
    setModal(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const payload = {
        name: form.name,
        type: form.type,
        currency: form.currency,
        initialBalance: parseFloat(form.initialBalance) || 0,
      }
      if (editing) {
        await accountsApi.update(editing.id, payload)
      } else {
        await accountsApi.create(payload)
      }
      setModal(false)
      load()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this account? All associated transactions will also be removed.')) return
    try {
      await accountsApi.remove(id)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) return <div className="page-loading">Loading...</div>
  if (error) return <div className="page-error">Could not load accounts: {error}</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Accounts</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Account</button>
      </div>

      {accounts.length === 0 ? (
        <div className="card">
          <p className="empty-state">No accounts yet. Add one to get started.</p>
        </div>
      ) : (
        <div className="card-grid">
          {accounts.map((acc) => (
            <div key={acc.id} className="account-card">
              <div className="account-card-top">
                <span className="type-pill">{acc.type.replace('_', ' ')}</span>
                <div className="row-actions">
                  <button className="btn-icon" onClick={() => openEdit(acc)} title="Edit">
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button className="btn-icon danger" onClick={() => handleDelete(acc.id)} title="Delete">
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6M14 11v6" />
                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="account-card-name">{acc.name}</div>
              <div className="account-card-balance">{fmt(acc.balance)}</div>
              <div className="account-card-currency">{acc.currency}</div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={editing ? 'Edit Account' : 'Add Account'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="form-error">{formError}</div>}
            <div className="form-group">
              <label>Account Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Chase Checking"
              />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {ACCOUNT_TYPES.map((t) => (
                  <option key={t} value={t}>{t.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            {!editing && (
              <div className="form-group">
                <label>Initial Balance</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.initialBalance}
                  onChange={(e) => setForm({ ...form, initialBalance: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            )}
            <div className="form-group">
              <label>Currency</label>
              <input
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase().slice(0, 3) })}
                placeholder="USD"
                maxLength={3}
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
