import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use(
  (config) => {
    // Note: In the future, this will be retrieved from Firebase Auth directly
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interfaces
export interface DashboardStats {
  totalUsers: { count: number; trendLabel: string; isPositive: boolean };
  activeEvents: { count: number; trendLabel: string; isPositive: boolean };
  reportedUsers: { count: number; trendLabel: string; isPositive: boolean };
}

export interface Sport {
  id: number;
  name: string;
  icon_url: string;
  isActive: boolean;
}

export interface UserProfile {
  firstname: string;
  lastname: string;
}

export interface User {
  id: string;
  user_profile: UserProfile;
  is_banned?: boolean;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_id: string;
  reason: string;
  severity: string;
  status: string;
  created_at: string;
  reporter: User;
  reported_user: User;
}

export interface PaginatedReports {
  data: Report[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Event {
  id: string;
  event_name: string;
  sport_type_id: number;
  created_at: string;
  created_by: User;
  sport_type: Sport;
  status?: string;
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
  starttime?: string;
  endtime?: string;
  duration?: number;
  max_people?: number;
  amount?: number;
  visibility_id?: number;
  isDeleted?: boolean;
}

export interface LocationPrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface PlaceDetails {
  name: string;
  latitude: number;
  longitude: number;
  formattedAddress: string;
}

export interface AdminRole {
  isAdmin: boolean;
  role: string;
}

// API Methods
export const verifyAdminRole = () => apiClient.get<AdminRole>('/users/me/role').then(res => res.data);
export const getStats = () => apiClient.get<DashboardStats>('/admin/stats').then(res => res.data);
export const getSports = () => apiClient.get<Sport[]>('/admin/sports').then(res => res.data);
export const createSport = (data: { name: string; icon_url: string }) => apiClient.post<Sport>('/admin/sports', data).then(res => res.data);
export const toggleSportStatus = (id: number) => apiClient.patch<Sport>(`/admin/sports/${id}/toggle`).then(res => res.data);
export const getReportedUsers = (params?: { search?: string, status?: string, page?: number, limit?: number }) => apiClient.get<PaginatedReports>('/admin/reports/users', { params }).then(res => res.data);
export const banUser = (reportId: string) => apiClient.post(`/admin/reports/users/${reportId}/ban`).then(res => res.data);
export const unbanUser = (userId: string) => apiClient.post(`/admin/users/${userId}/unban`).then(res => res.data);
export const dismissReport = (reportId: string) => apiClient.post<Report>(`/admin/reports/users/${reportId}/dismiss`).then(res => res.data);
export const getEvents = (search?: string) => apiClient.get<Event[]>('/admin/events', { params: search ? { search } : undefined }).then(res => res.data);
export const createEvent = (data: Partial<Event>) => apiClient.post<Event>('/admin/events', data).then(res => res.data);
export const updateEvent = (id: string, data: Partial<Event>) => apiClient.patch<Event>(`/admin/events/${id}`, data).then(res => res.data);
export const deleteEvent = (id: string) => apiClient.delete(`/admin/events/${id}`).then(res => res.data);
export const getLocationAutocomplete = (input: string) => apiClient.get<LocationPrediction[]>('/location/autocomplete', { params: { input } }).then(res => res.data);
export const getPlaceDetails = (placeId: string) => apiClient.get<PlaceDetails>(`/location/place/${placeId}`).then(res => res.data);
export const reverseGeocode = (lat: number, lng: number) => apiClient.get<{address: string}>('/location/reverse-geocode', { params: { lat, lng } }).then(res => res.data);
