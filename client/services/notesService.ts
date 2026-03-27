/**
 * Notes Service
 * Handles all notes-related API calls
 */

import apiClient from '@/lib/apiClient';
import {
  Note,
  NoteFormData,
  PaginatedNotes,
  SearchResult,
  SortOption,
  SortOrder,
  SearchMode,
} from '@/types';

export interface GetNotesParams {
  category?: string;
  page?: number;
  limit?: number;
  sortBy?: SortOption;
  order?: SortOrder;
  pinned?: boolean;
}

export const notesService = {
  // ─── Get all notes ──────────────────────────────────────────────────────────
  async getNotes(params: GetNotesParams = {}): Promise<PaginatedNotes> {
    const response = await apiClient.get<PaginatedNotes>('/notes', { params });
    return response.data;
  },

  // ─── Search notes ───────────────────────────────────────────────────────────
  async searchNotes(
    query: string,
    mode: SearchMode = 'basic',
    limit = 20
  ): Promise<SearchResult> {
    const response = await apiClient.get<SearchResult>('/notes/search', {
      params: { q: query, mode, limit },
    });
    return response.data;
  },

  // ─── Get categories ─────────────────────────────────────────────────────────
  async getCategories(): Promise<string[]> {
    const response = await apiClient.get<{ categories: string[] }>('/notes/categories');
    return response.data.categories;
  },

  // ─── Get single note ────────────────────────────────────────────────────────
  async getNoteById(id: string): Promise<Note> {
    const response = await apiClient.get<{ note: Note }>(`/notes/${id}`);
    return response.data.note;
  },

  // ─── Create note ────────────────────────────────────────────────────────────
  async createNote(data: NoteFormData): Promise<Note> {
    const response = await apiClient.post<{ note: Note }>('/notes', data);
    return response.data.note;
  },

  // ─── Update note ────────────────────────────────────────────────────────────
  async updateNote(id: string, data: Partial<NoteFormData> & { isPinned?: boolean }): Promise<Note> {
    const response = await apiClient.put<{ note: Note }>(`/notes/${id}`, data);
    return response.data.note;
  },

  // ─── Delete note ────────────────────────────────────────────────────────────
  async deleteNote(id: string): Promise<void> {
    await apiClient.delete(`/notes/${id}`);
  },

  // ─── Toggle pin ─────────────────────────────────────────────────────────────
  async togglePin(id: string, isPinned: boolean): Promise<Note> {
    const response = await apiClient.put<{ note: Note }>(`/notes/${id}`, { isPinned });
    return response.data.note;
  },

  // ─── Regenerate AI ──────────────────────────────────────────────────────────
  async regenerateAI(id: string): Promise<Note> {
    const response = await apiClient.post<{ note: Note }>(`/notes/${id}/regenerate`);
    return response.data.note;
  },
};
