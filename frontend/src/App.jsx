import { Routes, Route, Link } from 'react-router-dom'
import TicketList from './pages/TicketList.jsx'
import CreateTicket from './pages/CreateTicket.jsx'
import TicketDetail from './pages/TicketDetail.jsx'

export default function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark">SD</span>
          <span className="brand-name">Support Desk</span>
        </Link>
        <Link to="/tickets/new" className="btn btn-primary">
          + New ticket
        </Link>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<TicketList />} />
          <Route path="/tickets/new" element={<CreateTicket />} />
          <Route path="/tickets/:ticketId" element={<TicketDetail />} />
        </Routes>
      </main>
    </div>
  )
}