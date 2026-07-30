import api from './client';
import type { AuthResponse, BookDetail, BookSummary, Checkout, CheckoutResult, CreateBookPayload } from '../types';

export const authApi = {
  register: (payload: { email: string; password: string; fullName: string; role: string }) =>
    api.post<AuthResponse>('/auth/register', payload).then((r) => r.data),
  login: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const booksApi = {
  list: (params?: { search?: string; sortBy?: string; available?: boolean; featured?: boolean; count?: number }) =>
    api.get<BookSummary[]>('/books', { params }).then((r) => r.data),
  get: (id: number) => api.get<BookDetail>(`/books/${id}`).then((r) => r.data),
  create: (payload: CreateBookPayload) => api.post<BookDetail>('/books', payload).then((r) => r.data),
  update: (id: number, payload: CreateBookPayload) => api.put<BookDetail>(`/books/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/books/${id}`),
  checkout: (id: number) => api.post<CheckoutResult>(`/books/${id}/checkout`).then((r) => r.data),
  returnBook: (id: number) => api.post<BookDetail>(`/books/${id}/return`).then((r) => r.data),
};

export const reviewsApi = {
  create: (bookId: number, payload: { message: string; rating: number }) =>
    api.post(`/books/${bookId}/reviews`, payload).then((r) => r.data),
};

export const checkoutsApi = {
  active: () => api.get<Checkout[]>('/checkouts/active').then((r) => r.data),
};
