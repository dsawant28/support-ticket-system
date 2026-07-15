import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api, PRIORITIES } from '../api.js'

const EMPTY_FORM = {
  customer_name: '',
  customer_email: '',
  subject: '',
  description: '',
  priority: 'Medium',
}

export default function CreateTicket() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const next = {}
    if (!form.customer_name.trim()) next.customer_name = 'Customer name is required.'
    if (!form.customer_email.trim()) {
      next.customer_email = 'Customer email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email.trim())) {
      next.customer_email = 'Enter a valid email address.'
    }
    if (!form.subject.trim()) next.subject = 'Subject is required.'
    if (!form.description.trim()) next.description = 'Description is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      const ticket = await api.createTicket({
        customer_name: form.customer_name.trim(),
        customer_email: form.customer_email.trim(),
        subject: form.subject.trim(),
        description: form.description.trim(),
        priority: form.priority,
      })
      navigate(`/tickets/${ticket.id}`)
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <div>
          <h1>New ticket</h1>
          <p className="muted">Status will default to Open.</p>
        </div>
      </div>

      {submitError && <div className="alert alert-error">{submitError}</div>}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="customer_name">Customer name *</label>
          <input
            id="customer_name"
            className={`input ${errors.customer_name ? 'input-error' : ''}`}
            value={form.customer_name}
            onChange={update('customer_name')}
            placeholder="Jane Doe"
          />
          {errors.customer_name && (
            <span className="field-error">{errors.customer_name}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="customer_email">Customer email *</label>
          <input
            id="customer_email"
            type="email"
            className={`input ${errors.customer_email ? 'input-error' : ''}`}
            value={form.customer_email}
            onChange={update('customer_email')}
            placeholder="jane@example.com"
          />
          {errors.customer_email && (
            <span className="field-error">{errors.customer_email}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="subject">Subject *</label>
          <input
            id="subject"
            className={`input ${errors.subject ? 'input-error' : ''}`}
            value={form.subject}
            onChange={update('subject')}
            placeholder="Cannot log in to my account"
          />
          {errors.subject && <span className="field-error">{errors.subject}</span>}
        </div>

        <div className="field">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            className={`input textarea ${errors.description ? 'input-error' : ''}`}
            rows={6}
            value={form.description}
            onChange={update('description')}
            placeholder="Describe the issue in detail…"
          />
          {errors.description && (
            <span className="field-error">{errors.description}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            className="input"
            value={form.priority}
            onChange={update('priority')}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="form-actions">
          <Link to="/" className="btn btn-ghost">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}