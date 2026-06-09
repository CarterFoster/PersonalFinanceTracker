async function request(path, options = {}) {
  const token = localStorage.getItem('ft_token')

  const res = await fetch(`/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  })

  if (res.status === 401) {
    localStorage.removeItem('ft_token')
    localStorage.removeItem('ft_user')
    window.location.href = '/auth'
    return
  }

  if (res.status === 204) return null

  // Read the body exactly once — the stream can only be consumed once
  const text = await res.text()

  if (!res.ok) {
    let msg = text
    try {
      const body = JSON.parse(text)
      msg = body.message || body.error || text
    } catch {
      // body wasn't JSON — use raw text as-is
    }
    throw new Error(msg || `Request failed: ${res.status}`)
  }

  return text ? JSON.parse(text) : null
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
