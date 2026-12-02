const DAY = 86400000;

export function triage(ticket, now) {
  if (['Done', 'Resolved'].includes(ticket.status)) return null;
  const lastActivity = Date.parse(ticket.lastModified || ticket.dateCreated);
  const days = Math.floor((now - lastActivity) / DAY);
  const reasons = [];
  if (ticket.priority === 'Urgent') reasons.push('Urgent');
  if (!ticket.assignedTo?.trim() || ticket.assignedTo === 'Unassigned') reasons.push('Needs owner');
  if (days >= 7) reasons.push(days + ' days quiet');
  return { ticket, reasons, lastActivity: Number.isFinite(lastActivity) ? lastActivity : Infinity };
}

export function rankTickets(tickets, now) {
  return tickets.map(ticket => triage(ticket, now)).filter(Boolean).sort((a, b) =>
    Number(b.reasons.includes('Urgent')) - Number(a.reasons.includes('Urgent')) ||
    b.reasons.length - a.reasons.length || a.lastActivity - b.lastActivity ||
    a.ticket._id.localeCompare(b.ticket._id));
}
