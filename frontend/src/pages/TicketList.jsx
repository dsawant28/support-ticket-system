import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api, STATUSES, PRIORITIES } from '../api.js'
import StatusBadge from '../components/StatusBadge.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function TicketList() {
  const [tickets, setTickets] = useState([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchTickets = useCallback(() => {
    setLoading(true)
    setError('')
    const params = {}
    if (search.trim()) params.search = search.trim()
    if (status) params.status = status
    if (priority) params.priority = priority

    api
      .listTickets(params)
      .then((data) => {
        setTickets(data.items)
        setTotal(data.total)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [search, status, priority])

  // Debounce search input so we don't hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(fetchTickets, 300)
    return () => clearTimeout(t)
  }, [fetchTickets])

  const clearFilters = () => {
    setSearch('')
    setStatus('')
    setPriority('')
  }

  const hasFilters = search || status || priority

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Tickets</h1>
          <p className="muted">{total} total</p>
        </div>
      </div>

      <div className="filters">
        <input
          className="input filter-search"
          placeholder="Search by customer name or subject…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button className="btn btn-ghost" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading tickets…</div>
      ) : tickets.length === 0 ? (
        <div className="empty-state">
          <p>No tickets match these filters.</p>
          {hasFilters ? (
            <button className="btn btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          ) : (
            <Link to="/tickets/new" className="btn btn-primary">
              Create the first ticket
            </Link>
          )}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr
                  key={t.id}
                  className="table-row-link"
                  onClick={() => (window.location.href = `/tickets/${t.id}`)}
                >
                  <td className="mono muted">{t.id.slice(0, 8)}</td>
                  <td>
                    <div className="cell-primary">{t.customer_name}</div>
                    <div className="cell-secondary">{t.customer_email}</div>
                  </td>
                  <td>
                    <Link to={`/tickets/${t.id}`} className="table-link">
                      {t.subject}
                    </Link>
                  </td>
                  <td>
                    <StatusBadge status={t.status} />
                  </td>
                  <td>
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="muted">{formatDate(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}