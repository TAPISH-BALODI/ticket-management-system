import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { FiAlertCircle, FiInbox, FiPlus, FiSearch, FiUser, FiClock } from 'react-icons/fi';
import { rankTickets } from '../../utils/triage';
import { workspaceTickets } from '../../utils/workspaceTickets';
import TicketDetailModal from './TicketDetailModal';
import CreateTicketModal from './CreateTicketModal';

const filters = [
  ['Attention', FiInbox, row => row.reasons.length > 0],
  ['Needs owner', FiUser, row => row.reasons.includes('Needs owner')],
  ['Quiet for 7d', FiClock, row => row.reasons.some(reason => reason.endsWith('quiet'))],
  ['All open', FiAlertCircle, () => true],
];

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [state, setState] = useState('loading');
  const [revision, setRevision] = useState(0);
  const [filter, setFilter] = useState(0);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const refresh = () => setRevision(value => value + 1);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setState('loading');
    Promise.all([workspaceTickets({}, signal), axios.get(process.env.REACT_APP_BASE_URL + '/api/all-agents', { signal })])
      .then(([rows, team]) => {
        if (!Array.isArray(team.data)) throw new Error('Unable to load team');
        if (signal.aborted) return;
        setTickets(rows);
        setAgents(team.data);
        setState('ready');
      }).catch(() => { if (!signal.aborted) setState('error'); });
    return () => controller.abort();
  }, [revision]);

  const rows = useMemo(() => rankTickets(tickets, Date.now()), [tickets]);
  const query = search.trim().toLowerCase();
  const visible = rows.filter(filters[filter][2]).filter(({ ticket }) =>
    [ticket.topic, ticket.assignedTo, ticket._id].some(value => value?.toLowerCase().includes(query)));
  const selectedTicket = tickets.find(ticket => ticket._id === selected);

  return <section className="inbox">
    <header className="inbox-header"><div><h1>Triage inbox</h1>
      <p>Pick up urgent, unassigned, and quiet tickets.</p></div>
      <button className="new-ticket" disabled={state !== 'ready'} onClick={() => setCreating(true)}><FiPlus />New ticket</button>
    </header>
    <div className="queue-filters" aria-label="Ticket filters">{filters.map(([label, Icon, match], index) =>
      <button key={label} aria-pressed={filter === index} onClick={() => setFilter(index)}>
        <Icon /><span>{label}</span><strong>{state === 'ready' ? rows.filter(match).length : '—'}</strong>
      </button>)}</div>
    <section className="queue"><header><h2>{filters[filter][0]}</h2>
      <label><FiSearch /><input aria-label="Search tickets" placeholder="Search tickets or owners" value={search} onChange={e => setSearch(e.target.value)} /></label></header>
      {state === 'error' ? <div className="placeholder" role="alert">Couldn’t load the workspace. <button onClick={refresh}>Retry</button></div>
        : state === 'loading' ? <p className="placeholder" role="status">Loading tickets…</p>
        : visible.length ? visible.map(({ ticket, reasons }) =>
          <button className="ticket-row" key={ticket._id} onClick={() => setSelected(ticket._id)}>
            <span className="ticket-copy"><small>#{ticket._id.slice(-6).toUpperCase()} · {ticket.status}</small><b>{ticket.topic}</b>
              <span className="signals">{reasons.map(reason => <em key={reason} data-kind={reason === 'Urgent' ? 'urgent' : reason === 'Needs owner' ? 'owner' : 'quiet'}>{reason}</em>)}</span>
            </span><span className="owner"><FiUser />{ticket.assignedTo || 'Unassigned'}</span>
          </button>)
        : <p className="placeholder">{query ? 'No tickets match your search.' : 'No tickets in this queue.'}</p>}
    </section>
    {creating && <CreateTicketModal isOpen agents={agents} onClose={() => setCreating(false)} onSuccess={refresh} />}
    {selectedTicket && <TicketDetailModal key={selectedTicket._id} isOpen ticket={selectedTicket} agents={agents} onClose={() => setSelected(null)} onUpdate={refresh} />}
  </section>;
}
