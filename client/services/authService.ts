/**
 * Auth Service
 * Handles all authentication-related API calls
 */

import apiClient from '@/lib/apiClient';
import { AuthResponse, LoginData, SignupData, User } from '@/types';

export const authService = {
  async signup(data: SignupData): Promise<{ token: string; user: User }> {
    const response = await apiClient.post<AuthResponse>('/auth/signup', data);
    return { token: response.data.token, user: response.data.user };
  },

  async login(data: LoginData): Promise<{ token: string; user: User }> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return { token: response.data.token, user: response.data.user };
  },

  async getMe(): Promise<User> {
    const response = await apiClient.get<{ user: User }>('/auth/me');
    return response.data.user;
  },

  async updatePreferences(prefs: Partial<User['preferences']>): Promise<User> {
    const response = await apiClient.put<{ user: User }>('/auth/preferences', prefs);
    return response.data.user;
  },
};
