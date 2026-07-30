import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { booksApi } from '../api/libraryApi';
import type { BookSummary, CreateBookPayload } from '../types';

const emptyBook: CreateBookPayload = {
  title: '',
  author: '',
  description: '',
  coverImageUrl: 'https://picsum.photos/400/600',
  publisher: '',
  publicationDate: new Date().toISOString().slice(0, 10),
  category: 'Fiction',
  isbn: '',
  pageCount: 200,
};

export default function ManageBooksPage() {
  const [books, setBooks] = useState<BookSummary[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CreateBookPayload>(emptyBook);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBooks = async () => {
    const data = await booksApi.list({ sortBy: 'title' });
    setBooks(data);
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyBook);
    setOpen(true);
  };

  const openEdit = async (id: number) => {
    const book = await booksApi.get(id);
    setEditingId(id);
    setForm({
      title: book.title,
      author: book.author,
      description: book.description,
      coverImageUrl: book.coverImageUrl,
      publisher: book.publisher,
      publicationDate: book.publicationDate.slice(0, 10),
      category: book.category,
      isbn: book.isbn,
      pageCount: book.pageCount,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    setError('');
    try {
      if (editingId) {
        await booksApi.update(editingId, form);
        setSuccess('Book updated.');
      } else {
        await booksApi.create(form);
        setSuccess('Book added.');
      }
      setOpen(false);
      await loadBooks();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Save failed.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Remove this book from the library?')) return;
    try {
      await booksApi.remove(id);
      setSuccess('Book removed.');
      await loadBooks();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? 'Delete failed.');
    }
  };

  const updateField = (field: keyof CreateBookPayload, value: string | number) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Manage Books</Typography>
        <Button variant="contained" onClick={openCreate}>Add Book</Button>
      </Stack>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}
      <Paper sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Author</TableCell>
              <TableCell>ISBN</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {books.map((book) => (
              <TableRow key={book.id}>
                <TableCell>{book.title}</TableCell>
                <TableCell>{book.author}</TableCell>
                <TableCell>{book.isbn}</TableCell>
                <TableCell>{book.isAvailable ? 'Available' : 'Checked Out'}</TableCell>
                <TableCell align="right">
                  <IconButton aria-label="edit" onClick={() => openEdit(book.id)}><EditIcon /></IconButton>
                  <IconButton aria-label="delete" color="error" onClick={() => handleDelete(book.id)}><DeleteIcon /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editingId ? 'Edit Book' : 'Add Book'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Title" required value={form.title} onChange={(e) => updateField('title', e.target.value)} />
            <TextField label="Author" required value={form.author} onChange={(e) => updateField('author', e.target.value)} />
            <TextField label="Description" multiline minRows={3} value={form.description} onChange={(e) => updateField('description', e.target.value)} />
            <TextField label="Cover Image URL" value={form.coverImageUrl} onChange={(e) => updateField('coverImageUrl', e.target.value)} />
            <TextField label="Publisher" value={form.publisher} onChange={(e) => updateField('publisher', e.target.value)} />
            <TextField label="Publication Date" type="date" InputLabelProps={{ shrink: true }} value={form.publicationDate} onChange={(e) => updateField('publicationDate', e.target.value)} />
            <TextField label="Category" value={form.category} onChange={(e) => updateField('category', e.target.value)} />
            <TextField label="ISBN" required value={form.isbn} onChange={(e) => updateField('isbn', e.target.value)} />
            <TextField label="Page Count" type="number" value={form.pageCount} onChange={(e) => updateField('pageCount', Number(e.target.value))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
