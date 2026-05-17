import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ArticleProvider } from './context/ArticleContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import CategoryPage from './pages/CategoryPage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import WriteArticlePage from './pages/WriteArticlePage';
import BookmarksPage from './pages/BookmarksPage';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ArticleProvider>
          <div className="min-h-screen bg-neutral-50 flex flex-col">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/article/:slug" element={<ArticleDetailPage />} />
                <Route path="/category/:slug" element={<CategoryPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/bookmarks" element={<BookmarksPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/write" element={<WriteArticlePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  background: '#0d1f3c',
                  color: '#f8fafc',
                  borderRadius: '8px',
                  fontSize: '14px',
                  border: '1px solid #1a3a6b',
                },
                success: { iconTheme: { primary: '#22d3ee', secondary: '#0d1f3c' } },
                error:   { iconTheme: { primary: '#60a5fa', secondary: '#0d1f3c' } },
              }}
            />
          </div>
        </ArticleProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
