import axios from 'axios'

const API_BASE = 'http://localhost:8000/api'

const client = axios.create({ baseURL: API_BASE })

// Normalizes axios errors into a plain message string so components
// don't need to know about axios error shapes.
function unwrap(promise) {
  return promise
    .then((res) => res.data)
    .catch((err) => {
      const detail =
        err.response?.data?.detail ||
        err.message ||
        'Something went wrong. Please try again.'
      throw new Error(detail)
    })
}

export const api = {
  listTickets: (params) => unwrap(client.get('/tickets', { params })),
  getTicket: (id) => unwrap(client.get(`/tickets/${id}`)),
  createTicket: (payload) => unwrap(client.post('/tickets', payload)),
  updateStatus: (id, status) =>
    unwrap(client.patch(`/tickets/${id}/status`, { status })),
  listComments: (id) => unwrap(client.get(`/tickets/${id}/comments`)),
  addComment: (id, comment) =>
    unwrap(client.post(`/tickets/${id}/comments`, { comment })),
}

export const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed']
export const PRIORITIES = ['Low', 'Medium', 'High']