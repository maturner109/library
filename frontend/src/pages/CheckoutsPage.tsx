import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { checkoutsApi } from '../api/libraryApi';
import type { Checkout } from '../types';

export default function CheckoutsPage() {
  const [checkouts, setCheckouts] = useState<Checkout[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    checkoutsApi.active()
      .then(setCheckouts)
      .catch(() => setError('Unable to load active checkouts.'));
  }, []);

  return (
    <div>
      <Typography variant="h4" fontWeight={700} gutterBottom>Active Checkouts</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        All books currently checked out and their due dates.
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Book</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Checked Out</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {checkouts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>No active checkouts.</TableCell>
              </TableRow>
            ) : (
              checkouts.map((checkout) => (
                <TableRow key={checkout.id}>
                  <TableCell>
                    <RouterLink to={`/books/${checkout.bookId}`}>
                      {checkout.bookTitle} — {checkout.bookAuthor}
                    </RouterLink>
                  </TableCell>
                  <TableCell>
                    {checkout.customerName}
                    <Typography variant="caption" display="block">{checkout.customerEmail}</Typography>
                  </TableCell>
                  <TableCell>{dayjs(checkout.checkedOutAt).format('MMM D, YYYY')}</TableCell>
                  <TableCell>{dayjs(checkout.dueDate).format('MMM D, YYYY')}</TableCell>
                  <TableCell>
                    <Chip
                      label={checkout.isOverdue ? 'Overdue' : 'On Time'}
                      color={checkout.isOverdue ? 'error' : 'success'}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>
    </div>
  );
}
