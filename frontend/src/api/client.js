async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    let msg
    try {
      const body = await res.json()
      msg = body.message || body.error || JSON.stringify(body)
    } catch {
      msg = await res.text()
    }
    throw new Error(msg || `Request failed: ${res.status}`)
  }
  if (res.status === 204) return null
  return res.json()
}

export const accountsApi = {
  list: () => request('/accounts'),
  create: (data) => request('/accounts', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/accounts/${id}`, { method: 'DELETE' }),
}

export const transactionsApi = {
  list: () => request('/transactions'),
  byAccount: (accountId) => request(`/transactions/account/${accountId}`),
  create: (data) => request('/transactions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),
}

export const categoriesApi = {
  list: () => request('/categories'),
  create: (data) => request('/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
}
