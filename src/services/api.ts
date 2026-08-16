import {
  Trip,
  CreateTripInput,
  User,
  UserPreferences,
  Place,
  SavedPlace,
  TripShare,
  DestinationInfo,
  Activity,
  AIChatMessage,
} from '../types';

const TOKEN_KEY = 'ai_trip_planner_token';

export const getStoredToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setStoredToken = (token: string) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeStoredToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.error || data?.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return data as T;
}

// Authentication API
export const apiAuth = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ user: User; preferences: UserPreferences; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ user: User; preferences: UserPreferences; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  demoLogin: (role: 'user' | 'admin' = 'user') =>
    request<{ user: User; preferences: UserPreferences; token: string }>('/api/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ role }),
    }),

  getMe: () => request<{ user: User; preferences: UserPreferences }>('/api/auth/me'),

  updateProfile: (data: { name?: string; profile_image?: string }) =>
    request<{ user: User; message: string }>('/api/auth/update-profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updatePreferences: (data: Partial<UserPreferences>) =>
    request<{ preferences: UserPreferences; message: string }>('/api/auth/update-preferences', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  logout: () => request<{ message: string }>('/api/auth/logout', { method: 'POST' }),
};

// Trips API
export const apiTrips = {
  getAll: () => request<Trip[]>('/api/trips'),

  getById: (id: string) => request<Trip & { weather?: any; shareInfo?: TripShare; isOwner?: boolean }>(`/api/trips/${id}`),

  generate: (input: CreateTripInput) =>
    request<Trip>('/api/trips/generate', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  update: (id: string, updates: Partial<Trip>) =>
    request<Trip>(`/api/trips/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  delete: (id: string) => request<{ message: string }>(`/api/trips/${id}`, { method: 'DELETE' }),

  duplicate: (id: string) => request<Trip>(`/api/trips/${id}/duplicate`, { method: 'POST' }),

  addActivity: (tripId: string, dayId: string, activity: Partial<Activity>) =>
    request<{ activity: Activity; trip: Trip }>(`/api/trips/${tripId}/days/${dayId}/activities`, {
      method: 'POST',
      body: JSON.stringify(activity),
    }),

  updateActivity: (activityId: string, updates: Partial<Activity>) =>
    request<Activity>(`/api/activities/${activityId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  deleteActivity: (activityId: string) =>
    request<{ message: string }>(`/api/activities/${activityId}`, { method: 'DELETE' }),

  regenerateActivity: (tripId: string, data: { activityId: string; dayTitle: string }) =>
    request<{ activity: Activity; trip: Trip }>(`/api/trips/${tripId}/regenerate-activity`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  regenerateDay: (tripId: string, data: { dayId?: string; dayNumber?: number }) =>
    request<{ dayId: string; activities: Activity[]; trip: Trip }>(`/api/trips/${tripId}/regenerate-day`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  optimizeBudget: (tripId: string) =>
    request<{ message: string; trip: Trip }>(`/api/trips/${tripId}/optimize-budget`, { method: 'POST' }),

  createShare: (tripId: string) => request<TripShare>(`/api/trips/${tripId}/share`, { method: 'POST' }),

  revokeShare: (tripId: string) => request<{ message: string }>(`/api/trips/${tripId}/share`, { method: 'DELETE' }),

  getSharedTrip: (token: string) =>
    request<{ trip: Trip; share: TripShare; weather: any }>(`/api/shared-trip/${token}`),
};

// Places & Destinations API
export const apiPlaces = {
  getDestinations: () => request<DestinationInfo[]>('/api/destinations'),

  getPlaces: (params?: { destination?: string; category?: string }) => {
    const query = new URLSearchParams();
    if (params?.destination) query.append('destination', params.destination);
    if (params?.category) query.append('category', params.category);
    return request<Place[]>(`/api/places?${query.toString()}`);
  },

  getPlaceById: (id: string) => request<Place>(`/api/places/${id}`),

  getSavedPlaces: () => request<SavedPlace[]>('/api/saved-places'),

  savePlace: (placeId: string, notes?: string) =>
    request<SavedPlace>('/api/saved-places', {
      method: 'POST',
      body: JSON.stringify({ place_id: placeId, notes }),
    }),

  removeSavedPlace: (placeId: string) =>
    request<{ message: string }>(`/api/saved-places/${placeId}`, { method: 'DELETE' }),
};

// AI Assistant & Chat API
export const apiAIChat = {
  sendMessage: (data: { tripId?: string; userMessage: string; history?: Array<{ sender: string; text: string }> }) =>
    request<{
      message: string;
      suggestedActions: Array<{
        type:
          | 'ADD_ACTIVITY'
          | 'REMOVE_ACTIVITY'
          | 'UPDATE_ACTIVITY'
          | 'REGENERATE_DAY'
          | 'OPTIMIZE_BUDGET'
          | 'CHANGE_RESTAURANT'
          | 'CHANGE_HOTEL';
        label: string;
        payload?: any;
      }>;
      timestamp: string;
    }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  applyAction: (data: { tripId: string; actionType: string; payload?: any }) =>
    request<{ message: string; trip: Trip }>('/api/ai/apply-action', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Analytics API
export const apiAnalytics = {
  getStats: () =>
    request<{
      totalUsers: number;
      totalTrips: number;
      totalSavedPlaces: number;
      totalActivities: number;
      popularDestinations: Array<{ name: string; count: number }>;
      averageBudget: number;
      recentEvents: Array<{ id: string; event_name: string; user_id?: string; metadata?: any; created_at: string }>;
    }>('/api/analytics/stats'),

  trackEvent: (eventName: string, metadata?: any) =>
    request<{ success: boolean }>('/api/analytics/event', {
      method: 'POST',
      body: JSON.stringify({ eventName, metadata }),
    }),
};
