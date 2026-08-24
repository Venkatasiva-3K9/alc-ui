const API_BASE_URL = 'http://localhost:9090/api/sales';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.text();
      if (body) message = body;
    } catch (_) {}
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export function getSales() {
  return request(API_BASE_URL);
}

export function getSale(id) {
  return request(`${API_BASE_URL}/${encodeURIComponent(id)}`);
}

export function createSale(sale) {
  return request(API_BASE_URL, {
    method: 'POST',
    body: JSON.stringify(sale)
  });
}

export function updateSale(id, sale) {
  return request(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(sale)
  });
}

export function deleteSale(id) {
  return request(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}
