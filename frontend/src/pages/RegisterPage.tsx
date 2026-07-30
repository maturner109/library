import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { authApi } from '../api/libraryApi';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authApi.register({ email, password, fullName, role });
      login(response);
      navigate('/');
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box maxWidth={520} mx="auto">
      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>Create Account</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Join as a Customer to borrow books, or as a Librarian to manage the collection.
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Stack component="form" spacing={2} onSubmit={handleSubmit}>
          <TextField label="Full Name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <TextField label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField
            label="Password"
            type="password"
            required
            helperText="At least 8 characters with upper, lower, digit, and special character"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <FormControl required>
            <InputLabel>Role</InputLabel>
            <Select label="Role" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
              <MenuItem value="Customer">Customer</MenuItem>
              <MenuItem value="Librarian">Librarian</MenuItem>
            </Select>
          </FormControl>
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? 'Creating account…' : 'Sign Up'}
          </Button>
        </Stack>
        <Typography sx={{ mt: 2 }}>
          Already have an account? <Link component={RouterLink} to="/login">Sign in</Link>
        </Typography>
      </Paper>
    </Box>
  );
}
