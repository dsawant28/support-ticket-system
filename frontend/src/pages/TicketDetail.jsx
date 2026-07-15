import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api, STATUSES } from '../api.js'
import StatusBadge from '../components/StatusBadge.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TicketDetail() {
  const { ticketId } = useParams()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  const [statusUpdating, setStatusUpdating] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentError, setCommentError] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    setNotFound(false)
    api
      .getTicket(ticketId)
      .then(setTicket)
      .catch((err) => {
        if (err.message === 'Ticket not found') setNotFound(true)
        else setError(err.message)
      })
      .finally(() => setLoading(false))
  }, [ticketId])

  useEffect(() => {
    load()
  }, [load])

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value
    setStatusUpdating(true)
    setError('')
    try {
      const updated = await api.updateStatus(ticketId, newStatus)
      setTicket((t) => ({ ...t, ...updated }))
    } catch (err) {
      setError(err.message)
    } finally {
      setStatusUpdating(false)
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    setCommentError('')
    if (!commentText.trim()) {
      setCommentError('Comment cannot be empty.')
      return
    }
    setCommentSubmitting(true)
    try {
      const newComment = await api.addComment(ticketId, commentText.trim())
      setTicket((t) => ({ ...t, comments: [...t.comments, newComment] }))
      setCommentText('')
    } catch (err) {
      setCommentError(err.message)
    } finally {
      setCommentSubmitting(false)
    }
  }

  if (loading) return <div className="page empty-state">Loading ticket…</div>

  if (notFound) {
    return (
      <div className="page empty-state">
        <p>This ticket doesn't exist, or may have been removed.</p>
        <Link to="/" className="btn btn-primary">
          Back to tickets
        </Link>
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="page">
        {error && <div className="alert alert-error">{error}</div>}
      </div>
    )
  }

  return (
    <div className="page page-narrow">
      <Link to="/" className="back-link">
        ← All tickets
      </Link>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="page-header">
        <div>
          <p className="mono muted">{ticket.id}</p>
          <h1>{ticket.subject}</h1>
          <div className="badge-row">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
      </div>

      <div className="detail-grid">
        <section className="panel">
          <h2>Customer</h2>
          <div className="kv">
            <span className="k">Name</span>
            <span className="v">{ticket.customer_name}</span>
          </div>
          <div className="kv">
            <span className="k">Email</span>
            <span className="v">{ticket.customer_email}</span>
          </div>
          <div className="kv">
            <span className="k">Created</span>
            <span className="v">{formatDateTime(ticket.created_at)}</span>
          </div>
          <div className="kv">
            <span className="k">Updated</span>
            <span className="v">{formatDateTime(ticket.updated_at)}</span>
          </div>
        </section>

        <section className="panel">
          <h2>Description</h2>
          <p className="description-text">{ticket.description}</p>
        </section>

        <section className="panel">
          <h2>Status</h2>
          <select
            className="input"
            value={ticket.status}
            onChange={handleStatusChange}
            disabled={statusUpdating}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {statusUpdating && <p className="muted small">Saving…</p>}
        </section>

        <section className="panel">
          <h2>Internal notes ({ticket.comments.length})</h2>

          {ticket.comments.length === 0 ? (
            <p className="muted small">No internal notes yet.</p>
          ) : (
            <ul className="comment-list">
              {ticket.comments.map((c) => (
                <li key={c.id} className="comment">
                  <p>{c.comment}</p>
                  <span className="comment-time">
                    {formatDateTime(c.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <form className="comment-form" onSubmit={handleAddComment}>
            <textarea
              className="input textarea"
              rows={3}
              placeholder="Add an internal note (not visible to the customer)…"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            {commentError && <span className="field-error">{commentError}</span>}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={commentSubmitting}
            >
              {commentSubmitting ? 'Adding…' : 'Add note'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}