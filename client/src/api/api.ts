import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('runwise_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('runwise_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============ TYPES ============

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface UpdateProfileRequest {
  name?: string;
}

export interface Workout {
  id: string;
  name: string;
  distance: number;
  movingTime: number;
  averagePace: number;
  averageHeartrate: number | null;
  maxHeartrate: number | null;
  totalElevationGain: number;
  workoutDate: string;
  type: string;
  source: string;
}

export interface PredictPaceRequest {
  distance_km: number;
  average_heartrate: number;
  total_elevation_gain: number;
  hour_of_day: number;
  day_of_week: number;
  type: string;
}

export interface PredictPaceResponse {
  predicted_pace_seconds: number;
  predicted_pace_formatted: string;
}

// ============ AUTH ============

export const authApi = {
  register: async (email: string, password: string, name: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/api/auth/register', { email, password, name });
    return data;
  },
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/api/auth/login', { email, password });
    return data;
  },
  me: async (): Promise<User> => {
    const { data } = await api.get<User>('/api/auth/me');
    return data;
  },
  updateMe: async (updates: UpdateProfileRequest): Promise<User> => {
    const { data } = await api.put<User>('/api/auth/me', updates);
    return data;
  },
};

// ============ WORKOUTS ============

export const workoutsApi = {
  list: async (): Promise<Workout[]> => {
    const { data } = await api.get<Workout[]>('/api/workouts');
    return data;
  },
  get: async (id: string): Promise<Workout> => {
    const { data } = await api.get<Workout>(`/api/workouts/${id}`);
    return data;
  },
  create: async (workout: Partial<Workout>): Promise<Workout> => {
    const { data } = await api.post<Workout>('/api/workouts', workout);
    return data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/workouts/${id}`);
  },
};

// ============ PREDICTIONS ============

export const predictionsApi = {
  predictPace: async (request: PredictPaceRequest): Promise<PredictPaceResponse> => {
    const { data } = await api.post<PredictPaceResponse>('/api/predictions/pace', request);
    return data;
  },
  health: async (): Promise<{ ml_service_available: boolean; status: string }> => {
    const { data } = await api.get('/api/predictions/health');
    return data;
  },
};

// ============ SMASHRUN ============

export const smashrunApi = {
  sync: async (count: number = 20): Promise<{ imported: number; skipped: number; totalFetched: number }> => {
    const { data } = await api.post(`/api/smashrun/sync?count=${count}`);
    return data;
  },
  health: async () => {
    const { data } = await api.get('/api/smashrun/health');
    return data;
  },
};

// ============ UTILS ============

export const formatPace = (secondsPerKm: number): string => {
  if (!secondsPerKm || secondsPerKm <= 0) return '—';
  const min = Math.floor(secondsPerKm / 60);
  const sec = Math.round(secondsPerKm % 60);
  return `${min}:${sec.toString().padStart(2, '0')}`;
};

export const formatDistance = (meters: number): string => {
  if (!meters) return '0 км';
  const km = meters / 1000;
  return `${km.toFixed(2)} км`;
};

export const formatTime = (seconds: number): string => {
  if (!seconds) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const formatDuration = (seconds: number): string => {
  if (!seconds || seconds <= 0) return '0 мин';
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  if (h === 0) return `${m} мин`;
  if (m === 0) return `${h} ч`;
  return `${h} ч ${m} мин`;
};

export const formatDate = (iso: string): string => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
};