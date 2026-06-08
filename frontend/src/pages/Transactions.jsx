import { useState, useEffect, useCallback } from 'react'
import { transactionsApi, accountsApi, categoriesApi } from '../api/client'
import Modal from '../components/Modal'

const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

const fmtDate = (d) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })

const today = new Date().toISOString().split('T')[0]
const blankForm = { amount: '', date: today, description: '', type: 'EXPENSE', accountId: '', categoryId: '' }

export default function Transactions() {
  const [txs, setTxs] = useState([])
  const [accounts, setAccounts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterAccount, setFilterAccount] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blankForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  useEffect(() => {
    Promise.all([transactionsApi.list(), accountsApi.list(), categoriesApi.list()])
      .then(([ts, accs, cats]) => {
        setTxs(ts)
        setAccounts(accs)
        setCategories(cats)
        setLoading(false)
      })
      .catch((e) => { setError(e.message); setLoading(false) })
  }, [])

  const loadTxs = useCallback(() => {
    const req = filterAccount ? transactionsApi.byAccount(filterAccount) : transactionsApi.list()
    req.then(setTxs).catch((e) => alert(e.message))
  }, [filterAccount])

  useEffect(() => {
    if (!loading) loadTxs()
  }, [filterAccount])

  function openCreate() {
    setEditing(null)
    setForm({ ...blankForm, accountId: accounts[0]?.id ?? '' })
    setFormError(null)
    setModal(true)
  }

  function openEdit(tx) {
    setEditing(tx)
    setForm({
      amount: String(tx.amount),
      date: tx.date,
      description: tx.description || '',
      type: tx.type,
      accountId: tx.accountId,
      categoryId: tx.categoryId ?? '',
    })
    setFormError(null)
    setModal(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const payload = {
        amount: parseFloat(form.amount),
        date: form.date,
        description: form.description || null,
        type: form.type,
        accountId: parseInt(form.accountId),
        categoryId: form.categoryId ? parseInt(form.categoryId) : null,
      }
      if (editing) {
        await transactionsApi.update(editing.id, payload)
      } else {
        await transactionsApi.create(payload)
      }
      setModal(false)
      loadTxs()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this transaction?')) return
    try {
      await transactionsApi.remove(id)
      loadTxs()
    } catch (err) {
      alert(err.message)
    }
  }

  const displayed = [...txs].sort((a, b) => new Date(b.date) - new Date(a.date))

  if (loading) return <div className="page-loading">Loading...</div>
  if (error) return <div className="page-error">Could not load transactions: {error}</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
        <button className="btn btn-primary" onClick={openCreate} disabled={accounts.length === 0}>
          + Add Transaction
        </button>
      </div>

      {accounts.length === 0 && (
        <div className="info-banner">Create an account before adding transactions.</div>
      )}

      <div className="card">
        <div className="table-toolbar">
          <select
            className="filter-select"
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
          >
            <option value="">All Accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          <span className="table-count">{displayed.length} transaction{displayed.length !== 1 ? 's' : ''}</span>
        </div>

        {displayed.length === 0 ? (
          <p className="empty-state">No transactions found.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Account</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((tx) => (
                  <tr key={tx.id}>
                    <td className="nowrap">{fmtDate(tx.date)}</td>
                    <td>{tx.description || <span className="muted">—</span>}</td>
                    <td>{tx.categoryName || <span className="muted">—</span>}</td>
                    <td>{tx.accountName}</td>
                    <td>
                      <span className={`badge ${tx.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className={`nowrap ${tx.type === 'INCOME' ? 'amount-income' : 'amount-expense'}`}>
                      {tx.type === 'INCOME' ? '+' : '−'}{fmt(tx.amount)}
                    </td>
                    <td className="row-actions">
                      <button className="btn-icon" onClick={() => openEdit(tx)} title="Edit">
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="btn-icon danger" onClick={() => handleDelete(tx.id)} title="Delete">
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Transaction' : 'Add Transaction'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="form-error">{formError}</div>}
            <div className="form-row">
              <div className="form-group">
                <label>Amount</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Grocery run"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="INCOME">INCOME</option>
                  <option value="EXPENSE">EXPENSE</option>
                </select>
              </div>
              <div className="form-group">
                <label>Account</label>
                <select
                  required
                  value={form.accountId}
                  onChange={(e) => setForm({ ...form, accountId: e.target.value })}
                >
                  <option value="">Select account…</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Category <span className="label-optional">(optional)</span></label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                ))}
              </select>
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
