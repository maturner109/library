export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5281/api';
export const HUB_URL = import.meta.env.VITE_HUB_URL ?? 'http://localhost:5281/hubs/library';

export type UserRole = 'Librarian' | 'Customer';

export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: UserRole;
  expiresAt: string;
}

export interface BookSummary {
  id: number;
  title: string;
  author: string;
  description: string;
  coverImageUrl: string;
  isbn: string;
  averageRating: number;
  isAvailable: boolean;
}

export interface Review {
  id: number;
  userName: string;
  message: string;
  rating: number;
  createdAt: string;
}

export interface BookDetail extends BookSummary {
  publisher: string;
  publicationDate: string;
  category: string;
  isbn: string;
  pageCount: number;
  checkedOutBy?: string | null;
  dueDate?: string | null;
  reviews: Review[];
}

export interface CreateBookPayload {
  title: string;
  author: string;
  description: string;
  coverImageUrl: string;
  publisher: string;
  publicationDate: string;
  category: string;
  isbn: string;
  pageCount: number;
}

export interface Checkout {
  id: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  customerName: string;
  customerEmail: string;
  checkedOutAt: string;
  dueDate: string;
  isOverdue: boolean;
}

export interface CheckoutResult {
  checkoutId: number;
  bookId: number;
  bookTitle: string;
  dueDate: string;
}
