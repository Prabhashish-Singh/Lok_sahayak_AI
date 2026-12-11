import { buildMockChatResponse, MOCK_TRANSCRIPTIONS } from '../data/mockSchemes';

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';

export function isDemoMode() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === 'true') return true;
  }
  return !API_BASE;
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * POST ${API_BASE}/api/transcribe
 * FormData: audio (Blob), language ("pa" | "en")
 * Returns: { text: string }
 */
export async function transcribeAudio(audioBlob, language = 'en') {
  if (isDemoMode()) {
    await delay(900);
    return {
      text: MOCK_TRANSCRIPTIONS[language] || MOCK_TRANSCRIPTIONS.en,
    };
  }

  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');
  formData.append('language', language);

  const response = await fetch(`${API_BASE}/api/transcribe`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Transcription failed (${response.status})`);
  }

  return response.json();
}

/**
 * POST ${API_BASE}/api/chat
 * Payload: { message, domain, language, user_profile, history }
 * Returns: { reply, base_model_reply, schemes }
 */
export async function sendChatQuery({ message, domain = 'all', language = 'en', user_profile = {}, history = [] }) {
  if (isDemoMode()) {
    await delay(750);
    return buildMockChatResponse({ message, domain, language, user_profile });
  }

  const response = await fetch(`${API_BASE}/api/chat`, {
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

  if (!response.ok) {
    throw new Error(`Chat request failed (${response.status})`);
  }

  return response.json();
}
