import React from 'react';
import { FiInbox, FiColumns, FiCalendar, FiUsers, FiLayers } from 'react-icons/fi';
import './workspace.css';

const views = [
  ['dashboard', 'Triage inbox', FiInbox],
  ['kanban', 'Board', FiColumns],
  ['sprints', 'Sprints', FiCalendar],
  ['agents', 'Team', FiUsers],
];

export default function Layout({ children, currentView, onViewChange }) {
  return <div className="workspace">
    <aside className="rail">
      <div className="brand"><span><FiLayers /></span>TicketFlow</div>
      <nav aria-label="Workspace">{views.map(([id, label, Icon]) =>
        <button key={id} aria-current={currentView === id ? 'page' : undefined}
          onClick={() => onViewChange(id)}><Icon aria-hidden="true" />{label}</button>
      )}</nav>
    </aside>
    <main className="workarea">{children}</main>
  </div>;
}
