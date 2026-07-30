import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import BookCatalog from '../components/BookCatalog';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <Stack spacing={4}>
      <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)', color: 'white' }}>
        <Typography variant="h3" fontWeight={800} gutterBottom>
          Welcome to Community Library
        </Typography>
        <Typography variant="h6" sx={{ maxWidth: 720, opacity: 0.95, mb: 3 }}>
          Browse our collection, borrow books for 5 days, and share reviews with fellow readers.
        </Typography>
        {!isAuthenticated && (
          <Stack direction="row" spacing={2}>
            <Button variant="contained" color="secondary" component={RouterLink} to="/register">
              Create Account
            </Button>
            <Button variant="outlined" color="inherit" component={RouterLink} to="/login">
              Sign In
            </Button>
          </Stack>
        )}
      </Paper>

      <Box>
        {isAuthenticated ? (
          <>
            <BookCatalog
              featured
              title="Featured Books"
              subtitle="A hand-picked selection from our shelves"
            />
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Button component={RouterLink} to="/catalog" variant="outlined">
                View Full Catalog
              </Button>
            </Box>
          </>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
            <Typography variant="h5" gutterBottom>Sign in to browse books</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Our catalog, search, checkout, and reviews are available to registered members.
            </Typography>
            <Button component={RouterLink} to="/login" variant="contained">Sign In to Continue</Button>
          </Paper>
        )}
      </Box>
    </Stack>
  );
}
