import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { booksApi } from '../api/libraryApi';
import BookCard from '../components/BookCard';
import { useSignalR } from '../context/SignalRContext';
import type { BookSummary } from '../types';

interface Props {
  featured?: boolean;
  title: string;
  subtitle?: string;
}

export default function BookCatalog({ featured = false, title, subtitle }: Props) {
  const navigate = useNavigate();
  const { lastUpdatedBook } = useSignalR();
  const [books, setBooks] = useState<BookSummary[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [availability, setAvailability] = useState<'all' | 'available' | 'checked-out'>('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBooks = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await booksApi.list({
        search: search || undefined,
        sortBy,
        available: availability === 'all' ? undefined : availability === 'available',
        featured,
        count: featured ? 6 : undefined,
      });
      setBooks(data);
    } catch {
      setError('Unable to load books. Please sign in and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [search, sortBy, availability, featured]);

  useEffect(() => {
    if (!lastUpdatedBook) return;
    setBooks((current) =>
      current.map((book) => (book.id === lastUpdatedBook.id ? lastUpdatedBook : book)),
    );
  }, [lastUpdatedBook]);

  return (
    <Box>
      <Stack spacing={1} sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>{title}</Typography>
        {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      </Stack>

      {!featured && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
          <TextField
            fullWidth
            label="Search by title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, opacity: 0.6 }} /> }}
          />
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Sort By</InputLabel>
            <Select label="Sort By" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <MenuItem value="title">Title</MenuItem>
              <MenuItem value="author">Author</MenuItem>
              <MenuItem value="availability">Availability</MenuItem>
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Availability</InputLabel>
            <Select label="Availability" value={availability} onChange={(e) => setAvailability(e.target.value as typeof availability)}>
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="available">Available</MenuItem>
              <MenuItem value="checked-out">Checked Out</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outlined" onClick={loadBooks}>Refresh</Button>
        </Stack>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? (
        <Typography>Loading books…</Typography>
      ) : books.length === 0 ? (
        <Typography>No books found.</Typography>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} onSelect={(id) => navigate(`/books/${id}`)} />
          ))}
        </div>
      )}
    </Box>
  );
}
