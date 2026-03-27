// ─── User Types ───────────────────────────────────────────────────────────────

export interface User {
  _id: string;
  name: string;
  email: string;
  preferences: {
    theme: 'light' | 'dark';
    defaultCategory: string;
  };
  createdAt: string;
}

// ─── Note Types ───────────────────────────────────────────────────────────────

export type NoteColor =
  | 'red' | 'orange' | 'yellow' | 'green'
  | 'blue' | 'purple' | 'pink' | null;

export interface Note {
  _id: string;
  user: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  summary: string | null;
  aiGenerated: {
    tags: boolean;
    summary: boolean;
    title: boolean;
  };
  isPinned: boolean;
  color: NoteColor;
  createdAt: string;
  updatedAt: string;
}

export interface NoteFormData {
  title: string;
  content: string;
  category?: string;
  color?: NoteColor;
  tags?: string[];
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginatedNotes {
  notes: Note[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SearchResult {
  notes: Note[];
  mode: 'basic' | 'ai' | 'basic-regex';
  total: number;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
}

// ─── UI Types ─────────────────────────────────────────────────────────────────

export type SortOption = 'updatedAt' | 'createdAt' | 'title';
export type SortOrder = 'asc' | 'desc';
export type SearchMode = 'basic' | 'ai';
export type Theme = 'light' | 'dark';
