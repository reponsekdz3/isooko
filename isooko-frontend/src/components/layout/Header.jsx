import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  RiSearchLine, RiMenuLine, RiCloseLine, RiUserLine,
  RiLogoutBoxLine, RiDashboardLine, RiEditLine, RiArrowDownSLine,
  RiNotificationLine, RiBookmarkLine, RiSunLine, RiMoonLine
} from 'react-icons/ri';

const NAV_LINKS = [
  { label: 'World', slug: 'world' },
  { label: 'Technology', slug: 'technology' },
  { label: 'Business', slug: 'business' },
  { label: 'Sports', slug: 'sports' },
  { label: 'Health', slug: 'health' },
  { label: 'Politics', slug: 'politics' },
];

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <header className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${scrolled ? 'shadow-md' : 'border-b border-gray-200'}`}>
      {/* Top bar */}
      <div className="bg-gray-900 text-gray-400 text-xs py-1.5 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <span>Your trusted source for breaking news, analysis, and stories that matter</span>
          <span className="text-gray-500">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center mr-2">
                <span className="text-white font-black text-sm">I</span>
              </div>
              <span className="text-gray-900 font-black text-xl tracking-tight">isooko</span>
              <span className="ml-1.5 text-xs font-semibold text-primary-600 bg-primary-50 border border-primary-200 px-1.5 py-0.5 rounded uppercase tracking-wide">
                News
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center space-x-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.slug}
                to={`/category/${link.slug}`}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === `/category/${link.slug}`
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div ref={searchRef} className="relative">
              {searchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center">
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search news..."
                    className="w-48 sm:w-64 px-4 py-2 pl-10 text-sm rounded-full border-2 border-primary-400 bg-white focus:outline-none focus:border-primary-500"
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <RiSearchLine size={18} />
                  </div>
                  <button type="button" onClick={() => setSearchOpen(false)} className="ml-2 p-1.5 rounded-full hover:bg-gray-100 text-gray-500">
                    <RiCloseLine size={20} />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="p-2 rounded-full text-gray-600 hover:bg-gray-100 hover:text-primary-600 transition-colors"
                  aria-label="Search"
                >
                  <RiSearchLine size={22} />
                </button>
              )}
            </div>

            {/* User menu */}
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <img
                    src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                    alt={user.username}
                    className="h-8 w-8 rounded-full border-2 border-primary-200 object-cover"
                  />
                  <span className="text-sm font-medium text-gray-700 hidden sm:block max-w-[100px] truncate">
                    {user.full_name || user.username}
                  </span>
                  <RiArrowDownSLine size={16} className={`text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900 truncate">{user.full_name || user.username}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      {user.role === 'admin' && (
                        <span className="mt-1 inline-block text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium">Admin</span>
                      )}
                    </div>
                    <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors">
                      <RiDashboardLine size={16} /> My Dashboard
                    </Link>
                    <Link to="/write" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors">
                      <RiEditLine size={16} /> Write Article
                    </Link>
                    <Link to="/bookmarks" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors">
                      <RiBookmarkLine size={16} /> Bookmarks
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-600 transition-colors">
                        <RiUserLine size={16} /> Admin Panel
                      </Link>
                    )}
                    <div className="border-t border-gray-100 mt-1">
                      <button
                        onClick={logout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <RiLogoutBoxLine size={16} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors rounded-lg hover:bg-gray-50">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-sm">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <RiCloseLine size={24} /> : <RiMenuLine size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white shadow-lg">
          {/* Mobile Search */}
          <div className="px-4 py-3 border-b border-gray-100">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news..."
                className="w-full px-4 py-2.5 pl-10 text-sm rounded-full border border-gray-300 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <RiSearchLine size={18} />
              </div>
            </form>
          </div>

          {/* Mobile Nav Links */}
          <div className="px-4 py-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.slug}
                to={`/category/${link.slug}`}
                className="flex items-center justify-between px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 hover:text-primary-600 font-medium"
              >
                {link.label}
                <span className="text-gray-300">›</span>
              </Link>
            ))}
          </div>

          {/* Mobile Auth */}
          {!user && (
            <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
              <Link to="/login" className="flex-1 text-center py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700">
                Login
              </Link>
              <Link to="/register" className="flex-1 text-center py-2.5 rounded-lg bg-primary-600 text-sm font-semibold text-white">
                Sign Up
              </Link>
            </div>
          )}
          {user && (
            <div className="px-4 py-3 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <img src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} alt={user.username} className="h-10 w-10 rounded-full border-2 border-primary-200" />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{user.full_name || user.username}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link to="/dashboard" className="text-center py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-700">Dashboard</Link>
                <Link to="/write" className="text-center py-2 rounded-lg bg-primary-50 text-sm font-medium text-primary-700">Write</Link>
              </div>
              <button onClick={logout} className="mt-2 w-full py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50">
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
