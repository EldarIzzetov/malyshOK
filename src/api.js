const BASE = '/api'

async function request(url, options) {
  const res = await fetch(url, options)
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status}: ${text}`)
  }
  return res.json()
}

export function fetchCategories() {
  return request(`${BASE}/categories`)
}

export function fetchProducts(params = {}) {
  const sp = new URLSearchParams()
  if (params.cat) sp.set('cat', params.cat)
  if (params.q) sp.set('q', params.q)
  const qs = sp.toString()
  return request(`${BASE}/products${qs ? '?' + qs : ''}`)
}

export function fetchProduct(id) {
  return request(`${BASE}/products/${id}`)
}

export function createOrder(customer, items) {
  return request(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customer, items }),
  })
}
