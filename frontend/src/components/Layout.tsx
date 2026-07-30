import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Button,
  Container,
  Toolbar,
  Typography,
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout, isLibrarian } = useAuth();
  const navigate = useNavigate();

  return (
    <Box className="app-shell">
      <AppBar position="sticky" color="primary" elevation={1}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2 }}>
            <MenuBookIcon />
            <Typography
              variant="h6"
              component={Link}
              to="/"
              sx={{ flexGrow: 1, textDecoration: 'none', color: 'inherit', fontWeight: 700 }}
            >
              Community Library
            </Typography>
            <Button color="inherit" component={Link} to="/catalog">Catalog</Button>
            {isLibrarian && (
              <>
                <Button color="inherit" component={Link} to="/manage">Manage Books</Button>
                <Button color="inherit" component={Link} to="/checkouts">Checkouts</Button>
              </>
            )}
            {isAuthenticated ? (
              <>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {user?.fullName} ({user?.role})
                </Typography>
                <Button color="inherit" onClick={() => { logout(); navigate('/'); }}>Logout</Button>
              </>
            ) : (
              <>
                <Button color="inherit" component={Link} to="/login">Login</Button>
                <Button variant="outlined" color="inherit" component={Link} to="/register">Sign Up</Button>
              </>
            )}
          </Toolbar>
        </Container>
      </AppBar>
      <Container maxWidth="lg" component="main" sx={{ py: 4, flex: 1 }}>
        {children}
      </Container>
      <Box component="footer" sx={{ py: 3, textAlign: 'center', opacity: 0.7 }}>
        <Typography variant="body2">Community Library &copy; {new Date().getFullYear()}</Typography>
      </Box>
    </Box>
  );
}
