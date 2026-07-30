import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Rating,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { booksApi, reviewsApi } from '../api/libraryApi';
import { useAuth } from '../context/AuthContext';
import { useSignalR } from '../context/SignalRContext';
import type { BookDetail } from '../types';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isCustomer, isLibrarian, isAuthenticated } = useAuth();
  const { lastUpdatedBook } = useSignalR();
  const [book, setBook] = useState<BookDetail | null>(null);
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number | null>(5);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const bookId = Number(id);

  const loadBook = async () => {
    setError('');
    try {
      const data = await booksApi.get(bookId);
      setBook(data);
    } catch {
      setError('Unable to load book details.');
    }
  };

  useEffect(() => {
    if (!Number.isNaN(bookId)) {
      loadBook();
    }
  }, [bookId]);

  useEffect(() => {
    if (lastUpdatedBook && book && lastUpdatedBook.id === book.id) {
      setBook({ ...book, isAvailable: lastUpdatedBook.isAvailable, averageRating: lastUpdatedBook.averageRating });
    }
  }, [lastUpdatedBook]);

  const handleCheckout = async () => {
    try {
      const result = await booksApi.checkout(bookId);
      setFeedback(`Checked out until ${dayjs(result.dueDate).format('MMM D, YYYY')}.`);
      await loadBook();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Checkout failed.');
    }
  };

  const handleReturn = async () => {
    try {
      await booksApi.returnBook(bookId);
      setFeedback('Book marked as returned.');
      await loadBook();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Return failed.');
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return;
    try {
      await reviewsApi.create(bookId, { message, rating });
      setMessage('');
      setRating(5);
      setFeedback('Review submitted. Thank you!');
      await loadBook();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Unable to submit review.');
    }
  };

  if (!isAuthenticated) {
    return <Alert severity="warning">Please sign in to view book details.</Alert>;
  }

  if (!book) {
    return <Typography>{error || 'Loading…'}</Typography>;
  }

  return (
    <Stack spacing={3}>
      <Button variant="text" onClick={() => navigate(-1)} sx={{ alignSelf: 'flex-start' }}>← Back</Button>
      {error && <Alert severity="error">{error}</Alert>}
      {feedback && <Alert severity="success" onClose={() => setFeedback('')}>{feedback}</Alert>}

      <Paper sx={{ p: { xs: 2, md: 4 }, borderRadius: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4}>
          <Box sx={{ minWidth: 240, maxWidth: 280 }}>
            <img src={book.coverImageUrl} alt={book.title} style={{ width: '100%', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }} />
          </Box>
          <Box flex={1}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 1 }}>
              <Chip label={book.category} color="primary" variant="outlined" />
              <Chip label={book.isAvailable ? 'Available' : 'Checked Out'} color={book.isAvailable ? 'success' : 'warning'} />
            </Stack>
            <Typography variant="h3" fontWeight={800}>{book.title}</Typography>
            <Typography variant="h6" color="text.secondary" gutterBottom>by {book.author}</Typography>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <Rating value={book.averageRating} precision={0.1} readOnly />
              <Typography>{book.averageRating.toFixed(1)} ({book.reviews.length} reviews)</Typography>
            </Stack>
            <Typography paragraph>{book.description}</Typography>
            <Stack spacing={0.5} sx={{ mb: 2 }}>
              <Typography><strong>Publisher:</strong> {book.publisher}</Typography>
              <Typography><strong>Published:</strong> {dayjs(book.publicationDate).format('MMMM D, YYYY')}</Typography>
              <Typography><strong>ISBN:</strong> {book.isbn}</Typography>
              <Typography><strong>Pages:</strong> {book.pageCount}</Typography>
              {!book.isAvailable && (
                <>
                  <Typography><strong>Checked out by:</strong> {book.checkedOutBy}</Typography>
                  <Typography><strong>Due:</strong> {dayjs(book.dueDate).format('MMMM D, YYYY')}</Typography>
                </>
              )}
            </Stack>
            <Stack direction="row" spacing={2}>
              {isCustomer && book.isAvailable && (
                <Button variant="contained" onClick={handleCheckout}>Check Out (5 days)</Button>
              )}
              {isLibrarian && !book.isAvailable && (
                <Button variant="contained" color="secondary" onClick={handleReturn}>Mark Returned</Button>
              )}
            </Stack>
          </Box>
        </Stack>
      </Paper>

      {isCustomer && (
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h5" gutterBottom>Write a Review</Typography>
          <Stack component="form" spacing={2} onSubmit={handleReview}>
            <Box>
              <Typography component="legend">Rating</Typography>
              <Rating value={rating} onChange={(_, value) => setRating(value)} />
            </Box>
            <TextField
              label="Your review"
              multiline
              minRows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button type="submit" variant="outlined">Submit Review</Button>
          </Stack>
        </Paper>
      )}

      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h5" gutterBottom>Customer Reviews</Typography>
        {book.reviews.length === 0 ? (
          <Typography color="text.secondary">No reviews yet.</Typography>
        ) : (
          <Stack divider={<Divider flexItem />} spacing={2}>
            {book.reviews.map((review) => (
              <Box key={review.id}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography fontWeight={600}>{review.userName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {dayjs(review.createdAt).format('MMM D, YYYY')}
                  </Typography>
                </Stack>
                <Rating value={review.rating} readOnly size="small" />
                <Typography sx={{ mt: 1 }}>{review.message}</Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Paper>
    </Stack>
  );
}
