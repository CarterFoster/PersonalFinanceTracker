import { useState, useEffect } from 'react'
import { accountsApi, transactionsApi } from '../api/client'

const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

const fmtDate = (d) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })

export default function Dashboard() {
  const [accounts, setAccounts] = useState([])
  const [txs, setTxs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([accountsApi.list(), transactionsApi.list()])
      .then(([accs, ts]) => { setAccounts(accs); setTxs(ts); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }, [])

  if (loading) return <div className="page-loading">Loading...</div>
  if (error) return <div className="page-error">Could not load data: {error}</div>

  const totalBalance = accounts.reduce((s, a) => s + parseFloat(a.balance || 0), 0)
  const totalIncome = txs.filter((t) => t.type === 'INCOME').reduce((s, t) => s + parseFloat(t.amount), 0)
  const totalExpenses = txs.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + parseFloat(t.amount), 0)
  const net = totalIncome - totalExpenses

  const recent = [...txs].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10)

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Balance</div>
          <div className="stat-value">{fmt(totalBalance)}</div>
        </div>
        <div className="stat-card income-card">
          <div className="stat-label">Total Income</div>
          <div className="stat-value green">{fmt(totalIncome)}</div>
        </div>
        <div className="stat-card expense-card">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value red">{fmt(totalExpenses)}</div>
        </div>
        <div className={`stat-card ${net >= 0 ? 'income-card' : 'expense-card'}`}>
          <div className="stat-label">Net</div>
          <div className={`stat-value ${net >= 0 ? 'green' : 'red'}`}>{fmt(net)}</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="card-title">Recent Transactions</h2>
          {recent.length === 0 ? (
            <p className="empty-state">No transactions yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Account</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((tx) => (
                  <tr key={tx.id}>
                    <td>{fmtDate(tx.date)}</td>
                    <td>{tx.description || <span className="muted">—</span>}</td>
                    <td>{tx.categoryName || <span className="muted">—</span>}</td>
                    <td>{tx.accountName}</td>
                    <td className={tx.type === 'INCOME' ? 'amount-income' : 'amount-expense'}>
                      {tx.type === 'INCOME' ? '+' : '−'}{fmt(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h2 className="card-title">Accounts</h2>
          {accounts.length === 0 ? (
            <p className="empty-state">No accounts yet.</p>
          ) : (
            <div className="account-summary-list">
              {accounts.map((a) => (
                <div key={a.id} className="account-summary-item">
                  <div>
                    <div className="account-summary-name">{a.name}</div>
                    <div className="account-summary-type">{a.type.replace('_', ' ')}</div>
                  </div>
                  <div className="account-summary-balance">{fmt(a.balance)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
