import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 Unauthorized
    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// News API endpoints
export const newsAPI = {
  getHomepage: () => api.get('/news/'),
  getArticleBySlug: (slug) => api.get(`/news/${slug}`),
  getArticles: (params) => api.get('/news/', { params }),
  searchArticles: (query) => api.get('/search', { params: { q: query } }),
  getFeatured: () => api.get('/news/featured'),
  getTrending: () => api.get('/news/trending'),
  getByCategory: (slug, params) => api.get(`/news/category/${slug}`, { params }),
  getByAuthor: (username, params) => api.get(`/news/author/${username}`, { params }),
};

// Category API endpoints
export const categoryAPI = {
  getCategories: () => api.get('/categories/'),
  getCategoryBySlug: (slug) => api.get(`/categories/${slug}`),
  getTrendingByCategory: (slug) => api.get(`/categories/${slug}/trending`),
  getTags: () => api.get('/tags'),
};

// Auth API endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// User API endpoints
export const userAPI = {
  getUsers: (params) => api.get('/users/', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  toggleActive: (id) => api.patch(`/users/${id}/toggle-active`),
  getStats: () => api.get('/users/stats'),
};

// Comment API endpoints
export const commentAPI = {
  getCommentsByArticle: (articleId) => api.get(`/comments/article/${articleId}`),
  createComment: (commentData) => api.post('/comments', commentData),
  likeComment: (commentId) => api.post(`/comments/${commentId}/like`),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}`),
};

// Bookmark API endpoints
export const bookmarkAPI = {
  getBookmarks: () => api.get('/bookmarks/'),
  toggleBookmark: (articleId) => api.post('/bookmarks', { article_id: articleId }),
  getBookmarkStatus: (articleId) => api.get(`/bookmarks/check/${articleId}`),
};

// View API endpoints
export const viewAPI = {
  trackView: (articleId) => api.post(`/views`, { article_id: articleId }),
  getArticleViews: (articleId) => api.get(`/views/article/${articleId}`),
};

export default api;