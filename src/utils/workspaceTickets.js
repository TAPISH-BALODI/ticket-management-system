import axios from 'axios';

export async function workspaceTickets(filters = {}, signal) {
  const tickets = [];
  const pageSize = 100;
  for (let page = 1; ; page++) {
    const { data } = await axios.get(process.env.REACT_APP_BASE_URL + '/api/all-tickets', {
      params: { ...filters, page, pageSize }, signal
    });
    if (!Array.isArray(data)) throw new Error('Unable to load tickets');
    tickets.push(...data);
    if (data.length < pageSize) return tickets;
  }
}
