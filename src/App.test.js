import { rankTickets } from './utils/triage';

test('prioritizes urgent work, flags quiet ownerless tickets, and excludes resolved work', () => {
  const now = Date.parse('2026-12-02T00:00:00Z');
  const ranked = rankTickets([
    { _id: 'a', status: 'New', dateCreated: '2026-11-25' },
    { _id: 'b', status: 'Resolved', priority: 'Urgent' },
    { _id: 'c', priority: 'Urgent', assignedTo: 'Sam', lastModified: '2026-12-01' },
  ], now);
  expect(ranked.map(row => row.ticket._id)).toEqual(['c', 'a']);
  expect(ranked.map(row => row.reasons)).toEqual([['Urgent'], ['Needs owner', '7 days quiet']]);
});
