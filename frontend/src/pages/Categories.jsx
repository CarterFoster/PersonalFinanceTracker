import { useState, useEffect } from 'react'
import { categoriesApi } from '../api/client'
import Modal from '../components/Modal'

const blankForm = { name: '', type: 'EXPENSE' }

function CategoryList({ items, onEdit, onDelete }) {
  if (items.length === 0) return <p className="empty-state">None yet.</p>
  return (
    <ul className="category-list">
      {items.map((c) => (
        <li key={c.id} className="category-item">
          <span>{c.name}</span>
          <div className="row-actions">
            <button className="btn-icon" onClick={() => onEdit(c)} title="Edit">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <button className="btn-icon danger" onClick={() => onDelete(c.id)} title="Delete">
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Categories() {
  const [cats, setCats] = useState([])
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
    categoriesApi.list()
      .then((data) => { setCats(data); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }

  function openCreate() {
    setEditing(null)
    setForm(blankForm)
    setFormError(null)
    setModal(true)
  }

  function openEdit(cat) {
    setEditing(cat)
    setForm({ name: cat.name, type: cat.type })
    setFormError(null)
    setModal(true)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this category?')) return
    try {
      await categoriesApi.remove(id)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      if (editing) {
        await categoriesApi.update(editing.id, form)
      } else {
        await categoriesApi.create(form)
      }
      setModal(false)
      load()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const income = cats.filter((c) => c.type === 'INCOME')
  const expense = cats.filter((c) => c.type === 'EXPENSE')

  if (loading) return <div className="page-loading">Loading...</div>
  if (error) return <div className="page-error">Could not load categories: {error}</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Categories</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Category</button>
      </div>

      <div className="two-col">
        <div className="card">
          <h2 className="card-title">
            <span className="badge badge-income">INCOME</span>
            Income Categories
          </h2>
          <CategoryList items={income} onEdit={openEdit} onDelete={handleDelete} />
        </div>
        <div className="card">
          <h2 className="card-title">
            <span className="badge badge-expense">EXPENSE</span>
            Expense Categories
          </h2>
          <CategoryList items={expense} onEdit={openEdit} onDelete={handleDelete} />
        </div>
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Category' : 'Add Category'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit} className="form">
            {formError && <div className="form-error">{formError}</div>}
            <div className="form-group">
              <label>Category Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Groceries"
              />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="INCOME">INCOME</option>
                <option value="EXPENSE">EXPENSE</option>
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
