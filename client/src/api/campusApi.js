const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 500, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const { headers, ...restOptions } = options;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      ...restOptions,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the CampusFind server. Make sure the backend is running.',
      0
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      Array.isArray(payload?.errors) ? payload.errors : []
    );
  }

  return payload.data;
}

export function fetchStats() {
  return request('/stats');
}

export function fetchItems(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value).trim());
    }
  });

  const query = searchParams.toString();
  return request(query ? `/items?${query}` : '/items');
}

export function fetchItemById(id) {
  return request(`/items/${encodeURIComponent(id)}`);
}

export function createItem(data) {
  return request('/items', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateItemStatus(id, status) {
  return request(`/items/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function submitClaim(id, data) {
  return request(`/items/${encodeURIComponent(id)}/claims`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function verifyModeratorKey(adminKey) {
  return request('/moderator/verify', {
    headers: {
      'x-admin-key': adminKey,
    },
  });
}

export function fetchModeratorClaims(adminKey) {
  return request('/moderator/claims', {
    headers: {
      'x-admin-key': adminKey,
    },
  });
}

export function updateModeratorClaimStatus(claimId, status, adminKey) {
  return request(`/moderator/claims/${encodeURIComponent(claimId)}`, {
    method: 'PATCH',
    headers: {
      'x-admin-key': adminKey,
    },
    body: JSON.stringify({ status }),
  });
}

export function deleteModeratorItem(itemId, adminKey) {
  return request(`/moderator/items/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
    headers: {
      'x-admin-key': adminKey,
    },
  });
}
