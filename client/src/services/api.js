const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

function getAuthHeader() {
  const token = localStorage.getItem('vocalpersona_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export const api = {
  // Auth
  async register(name, email, password) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    return res.json();
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async googleLogin({ email, name, avatar_url, google_id }) {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, avatar_url, google_id })
    });
    return res.json();
  },

  async appleLogin({ email, name, apple_id }) {
    const res = await fetch(`${API_BASE}/auth/apple`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, apple_id })
    });
    return res.json();
  },

  async guestLogin() {
    const res = await fetch(`${API_BASE}/auth/guest-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return res.json();
  },

  async forgotPassword(email) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return res.json();
  },

  async resetPassword(token, newPassword) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword })
    });
    return res.json();
  },

  async verifyEmail(code, email) {
    const res = await fetch(`${API_BASE}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ code, email })
    });
    return res.json();
  },

  async resendVerificationOtp(email) {
    const res = await fetch(`${API_BASE}/auth/resend-verification-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ email })
    });
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  // Sessions
  async getStatsOverview() {
    const res = await fetch(`${API_BASE}/sessions/stats/overview`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async getSessions(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/sessions?${query}`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async getSessionById(id) {
    const res = await fetch(`${API_BASE}/sessions/${id}`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async createSession({ scenarioId, scenarioTitle, goalText, voiceTranscript }) {
    const res = await fetch(`${API_BASE}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ scenarioId, scenarioTitle, goalText, voiceTranscript })
    });
    return res.json();
  },

  async submitAttempt(sessionId, { photoBase64, photoFile, userApiKey }) {
    if (photoFile) {
      const formData = new FormData();
      formData.append('photo', photoFile);
      if (userApiKey) formData.append('userApiKey', userApiKey);

      const res = await fetch(`${API_BASE}/sessions/${sessionId}/attempt`, {
        method: 'POST',
        headers: { ...getAuthHeader() },
        body: formData
      });
      return res.json();
    } else {
      const res = await fetch(`${API_BASE}/sessions/${sessionId}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ photoBase64, userApiKey })
      });
      return res.json();
    }
  },

  async toggleFavorite(sessionId) {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}/favorite`, {
      method: 'PATCH',
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async deleteSession(sessionId) {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  // Goals
  async getGoals() {
    const res = await fetch(`${API_BASE}/goals`, {
      headers: { ...getAuthHeader() }
    });
    return res.json();
  },

  async createGoal(title, targetScore, deadline) {
    const res = await fetch(`${API_BASE}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ title, targetScore, deadline })
    });
    return res.json();
  }
};
