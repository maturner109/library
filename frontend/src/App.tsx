import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import Layout from './components/Layout';
import LibrarianRoute from './components/LibrarianRoute';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { SignalRProvider } from './context/SignalRContext';
import BookDetailPage from './pages/BookDetailPage';
import CatalogPage from './pages/CatalogPage';
import CheckoutsPage from './pages/CheckoutsPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ManageBooksPage from './pages/ManageBooksPage';
import RegisterPage from './pages/RegisterPage';
import theme from './theme';
import './App.css';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <SignalRProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="/catalog" element={<CatalogPage />} />
                  <Route path="/books/:id" element={<BookDetailPage />} />
                </Route>
                <Route element={<LibrarianRoute />}>
                  <Route path="/manage" element={<ManageBooksPage />} />
                  <Route path="/checkouts" element={<CheckoutsPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </SignalRProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
