const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';
const API_KEY = import.meta.env.VITE_API_KEY || 'smartkot-admin-dev-key';

const getHeaders = () => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY,
  };
  
  const token = localStorage.getItem('auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

export const api = {
  async getCameras() {
    const response = await fetch(`${BACKEND_URL}/api/cameras`, {
      headers: getHeaders(),
    });
    return response.json();
  },

  async getCamera(id: string) {
    const response = await fetch(`${BACKEND_URL}/api/cameras/${id}`, {
      headers: getHeaders(),
    });
    return response.json();
  },

  async createCamera(camera: {
    name: string;
    location?: string;
    rtspUrl: string;
    streamMode?: string;
    vpsStreamUrl?: string;
    vpsPushEndpoint?: string;
  }) {
    const response = await fetch(`${BACKEND_URL}/api/cameras`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(camera),
    });
    return response.json();
  },

  async updateCamera(id: string, updates: Partial<{
    name: string;
    location: string;
    rtspUrl: string;
    streamMode: string;
    vpsStreamUrl: string;
    vpsPushEndpoint: string;
    status: string;
  }>) {
    const response = await fetch(`${BACKEND_URL}/api/cameras/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    return response.json();
  },

  async deleteCamera(id: string) {
    const response = await fetch(`${BACKEND_URL}/api/cameras/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return response.json();
  },

  async startStream(cameraId: string) {
    const response = await fetch(`${BACKEND_URL}/api/cameras/stream/start`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ cameraId }),
    });
    return response.json();
  },

  async stopStream(cameraId: string) {
    const response = await fetch(`${BACKEND_URL}/api/cameras/stream/stop`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ cameraId }),
    });
    return response.json();
  },

  async getStreamStatus(cameraId: string) {
    const response = await fetch(`${BACKEND_URL}/api/cameras/stream/status/${cameraId}`, {
      headers: getHeaders(),
    });
    return response.json();
  },

  async startRecording(cameraId: string, rtspUrl: string, cameraName: string) {
    const response = await fetch(`${BACKEND_URL}/api/recordings/start`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ cameraId, rtspUrl, cameraName }),
    });
    return response.json();
  },

  async stopRecording(cameraId: string) {
    const response = await fetch(`${BACKEND_URL}/api/recordings/stop`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ cameraId }),
    });
    return response.json();
  },

  async getRecordings() {
    const response = await fetch(`${BACKEND_URL}/api/recordings`, {
      headers: getHeaders(),
    });
    return response.json();
  },

  async getRecordingStatus(cameraId: string) {
    const response = await fetch(`${BACKEND_URL}/api/recordings/status/${cameraId}`, {
      headers: getHeaders(),
    });
    return response.json();
  },

  async deleteRecording(id: string) {
    const response = await fetch(`${BACKEND_URL}/api/recordings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return response.json();
  },

  async verifyCamera(rtspUrl: string, hlsUrl?: string, streamMode?: string) {
    const response = await fetch(`${BACKEND_URL}/api/cameras/verify`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ rtspUrl, hlsUrl, streamMode }),
    });
    return response.json();
  },

  async login(email: string, password: string) {
    const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
      },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }
    return response.json();
  },

  async verifyAuth() {
    const response = await fetch(`${BACKEND_URL}/api/auth/verify`, {
      headers: getHeaders(),
    });
    if (!response.ok) {
      throw new Error('Unauthorized');
    }
    return response.json();
  },

  async logout() {
    const response = await fetch(`${BACKEND_URL}/api/auth/logout`, {
      method: 'POST',
      headers: getHeaders(),
    });
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_role');
    if (!response.ok) {
      throw new Error('Logout failed');
    }
    return response.json();
  },
};
