const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '' : 'http://localhost:8000')
).replace(/\/$/, '');

const REQUEST_TIMEOUT_MS = 60000;

export class ApiError extends Error {
  constructor(message, status = null, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function apiFetch(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: options.signal || controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new ApiError(
        'The AI service took too long to respond. Please try again.',
        504,
      );
    }
    throw new ApiError(
      'Cannot reach the Lok Sahayak backend. Check that the API server is running.',
    );
  } finally {
    clearTimeout(timer);
  }

  const contentType = response.headers.get('content-type') || '';
  let payload = null;

  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  } else {
    const text = await response.text();
    payload = text ? { detail: text } : null;
  }

  if (!response.ok) {
    const detail = payload?.detail;
    let message;

    if (Array.isArray(detail)) {
      message = detail
        .map((item) => item.msg || item.message)
        .filter(Boolean)
        .join('. ');
    } else if (typeof detail === 'string') {
      message = detail;
    } else if (typeof payload?.message === 'string') {
      message = payload.message;
    } else if (response.status === 401) {
      message = 'AI provider authentication failed. Check the backend API key.';
    } else if (response.status === 403) {
      message = 'Access to the AI model was denied (403).';
    } else if (response.status === 404) {
      message = 'The requested AI model or backend endpoint could not be found (404).';
    } else if (response.status === 429) {
      message = 'The AI service is rate-limited right now. Please wait and try again.';
    } else if (response.status >= 500) {
      message = 'The Lok Sahayak backend or AI provider is temporarily unavailable.';
    } else {
      message = `API request failed (${response.status})`;
    }

    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

export async function checkBackendHealth() {
  return apiFetch('/api/health');
}

/**
 * POST ${API_BASE}/api/transcribe
 * FormData: audio (Blob), language ("pa" | "en")
 * Returns: { text: string }
 */
export async function transcribeAudio(audioBlob, language = 'en') {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');
  formData.append('language', language);

  return apiFetch('/api/transcribe', {
    method: 'POST',
    body: formData,
  });
}

/**
 * POST ${API_BASE}/api/chat
 * Payload: { message, domain, language, user_profile, history }
 * Returns: { reply, base_model_reply, schemes }
 */
export async function sendChatQuery({ message, domain = 'all', language = 'en', user_profile = {}, history = [] }) {
  if (!message?.trim()) {
    throw new ApiError('Please enter a message.');
  }

  return apiFetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      domain,
      language,
      user_profile,
      history,
    }),
  });
}
