export async function apiFetch(input: RequestInfo | URL, init?: RequestInit, retries = 3): Promise<Response> {
  const restaurantId = localStorage.getItem('restaurantId');
  
  // Also append to URL query parameter if it's a relative API route, to be 100% safe
  let finalInput = input;
  if (restaurantId && typeof input === 'string' && input.startsWith('/api/')) {
    const separator = input.includes('?') ? '&' : '?';
    // Only append if it doesn't already have restaurantId
    if (!input.includes('restaurantId=')) {
      finalInput = `${input}${separator}restaurantId=${restaurantId}`;
    }
  }

  const newInit: RequestInit = init ? { ...init } : {};
  if (restaurantId) {
    const headers = newInit.headers || {};
    if (headers instanceof Headers) {
      headers.set('X-Restaurant-ID', restaurantId);
      newInit.headers = headers;
    } else if (Array.isArray(headers)) {
      headers.push(['X-Restaurant-ID', restaurantId]);
      newInit.headers = headers;
    } else {
      newInit.headers = {
        ...headers,
        'X-Restaurant-ID': restaurantId
      } as Record<string, string>;
    }
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(finalInput, newInit);
      const contentType = res.headers.get('content-type') || '';
      // If server is in "Starting Server..." state or 502/503 HTML response, wait and retry
      if ((!res.ok && res.status >= 500) || contentType.includes('text/html')) {
        if (attempt < retries) {
          await new Promise(r => setTimeout(r, 800));
          continue;
        }
      }
      return res;
    } catch (err) {
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, 800));
        continue;
      }
      throw err;
    }
  }

  return fetch(finalInput, newInit);
}

export async function safeFetchJson<T = any>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await apiFetch(url, init);
    if (!res.ok) {
      return null;
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }
    return await res.json();
  } catch (err) {
    return null;
  }
}

