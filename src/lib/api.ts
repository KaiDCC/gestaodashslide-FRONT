const API_BASE = 'http://localhost:8005'

export async function fetchSummary() {
  const res = await fetch(`${API_BASE}/dashboard/summary`)
  if (!res.ok) throw new Error('Erro ao buscar summary')
  return res.json()
}

export async function fetchByUser() {
  const res = await fetch(`${API_BASE}/dashboard/by-user`)
  if (!res.ok) throw new Error('Erro ao buscar by-user')
  return res.json()
}

export async function fetchByStatus() {
  const res = await fetch(`${API_BASE}/dashboard/by-status`)
  if (!res.ok) throw new Error('Erro ao buscar by-status')
  return res.json()
}
