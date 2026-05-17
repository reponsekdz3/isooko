import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { newsAPI } from '../../services/api.service';
import {
  RiSearchLine, RiMenuLine, RiCloseLine, RiUserLine,
  RiLogoutBoxLine, RiDashboardLine, RiEditLine, RiArrowDownSLine,
  RiBookmarkLine, RiArrowRightLine,
} from 'react-icons/ri';
import { FiChevronDown } from 'react-icons/fi';

const ALL_CATEGORIES = [
  { label: 'Politics',      slug: 'politics'      },
  { label: 'World',         slug: 'world'         },
  { label: 'Business',      slug: 'business'      },
  { label: 'Technology',    slug: 'technology'    },
  { label: 'Sports',        slug: 'sports'        },
  { label: 'Entertainment', slug: 'entertainment' },
  { label: 'Health',        slug: 'health'        },
  { label: 'Science',       slug: 'science'       },
  { label: 'Education',     slug: 'education'     },
  { label: 'Environment',   slug: 'environment'   },
  { label: 'Culture',       slug: 'culture'       },
  { label: 'Travel',        slug: 'travel'        },
];

const NAV_PRIMARY   = ALL_CATEGORIES.slice(0, 7);
const NAV_MORE      = ALL_CATEGORIES.slice(7);

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [searchOpen,   setSearchOpen]   = useState(false);
  const [searchQuery,  setSearchQuery]  = useState('');
  const [searchResults,setSearchResults]= useState([]);
  const [searching,    setSearching]    = useState(false);
  const [userMenu,     setUserMenu]     = useState(false);
  const [moreMenu,     setMoreMenu]     = useState(false);
  const [scrolled,     setScrolled]     = useState(false);
  const [ticker,       setTicker]       = useState([]);
  const [tickerIdx,    setTickerIdx]    = useState(0);

  const searchRef   = useRef(null);
  const userMenuRef = useRef(null);
  const moreMenuRef = useRef(null);
  const searchTimer = useRef(null);

  /* Scroll shadow */
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 2);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  /* Close overlays on route change */
  useEffect(() => {
    setMobileOpen(false);
    setUserMenu(false);
    setMoreMenu(false);
    setSearchOpen(false);
  }, [location.pathname]);

  /* Click-outside to close user/more menus */
  useEffect(() => {
    const fn = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenu(false);
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) setMoreMenu(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  /* Breaking news ticker */
  useEffect(() => {
    newsAPI.getTrending().then(r => {
      const items = (r.data?.data || r.data || []).slice(0, 6);
      setTicker(items);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (ticker.length < 2) return;
    const iv = setInterval(() => setTickerIdx(i => (i + 1) % ticker.length), 5000);
    return () => clearInterval(iv);
  }, [ticker.length]);

  /* Debounced search */
  const handleSearchInput = useCallback((q) => {
    setSearchQuery(q);
    clearTimeout(searchTimer.current);
    if (!q.trim()) { setSearchResults([]); return; }
    setSearching(true);
    searchTimer.current = setTimeout(async () => {
      try {
        const r = await newsAPI.searchArticles(q);
        setSearchResults((r.data?.data || r.data || []).slice(0, 5));
      } catch { setSearchResults([]); }
      finally { setSearching(false); }
    }, 400);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchResults([]);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenu(false);
  };

  const isActive = (slug) => location.pathname === `/category/${slug}`;

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <>
      {/* ── Top Strip ── */}
      <div className="bg-navy-950 text-neutral-400 text-xs hidden md:block">
        <div className="max-w-screen-xl mx-auto px-4 flex items-center justify-between h-8">
          <span>{today}</span>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-white transition-colors">About</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
            <a href="#" className="hover:text-white transition-colors">Advertise</a>
          </div>
        </div>
      </div>

      {/* ── Main Header ── */}
      <header className={`sticky top-0 z-200 bg-navy-900 transition-shadow duration-200 ${scrolled ? 'shadow-nav' : ''}`}>

        {/* Brand bar */}
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="flex items-center justify-between h-14 md:h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
                <span className="text-white font-display font-bold text-sm">I</span>
              </div>
              <div className="leading-none">
                <span className="text-white font-display font-bold text-lg tracking-tight">isooko</span>
                <span className="block text-cyan-400 text-[9px] font-semibold uppercase tracking-widest -mt-0.5">News Hub</span>
              </div>
            </Link>

            {/* Desktop right controls */}
            <div className="hidden md:flex items-center gap-2">
              {/* Search toggle */}
              <button
                onClick={() => { setSearchOpen(o => !o); setSearchQuery(''); setSearchResults([]); }}
                className="p-2 text-neutral-300 hover:text-white hover:bg-navy-700 rounded-lg transition-colors"
                aria-label="Search"
              >
                <RiSearchLine size={20} />
              </button>

              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenu(o => !o)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-neutral-300 hover:text-white hover:bg-navy-700 transition-colors"
                  >
                    <img
                      src={user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.full_name}`}
                      alt={user.full_name}
                      className="w-7 h-7 rounded-full object-cover border border-navy-600"
                    />
                    <span className="font-medium max-w-[100px] truncate">{user.full_name?.split(' ')[0]}</span>
                    <FiChevronDown size={14} className={`transition-transform ${userMenu ? 'rotate-180' : ''}`} />
                  </button>

                  {userMenu && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-dropdown border border-neutral-100 py-1 z-100 animate-slide-down">
                      <div className="px-4 py-3 border-b border-neutral-100">
                        <p className="font-semibold text-navy-900 text-sm truncate">{user.full_name}</p>
                        <p className="text-xs text-neutral-500 truncate">{user.email}</p>
                      </div>
                      <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors">
                        <RiDashboardLine size={16} /> Dashboard
                      </Link>
                      <Link to="/bookmarks" className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors">
                        <RiBookmarkLine size={16} /> Bookmarks
                      </Link>
                      {(user.role === 'admin' || user.role === 'author') && (
                        <Link to="/write" className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors">
                          <RiEditLine size={16} /> Write Article
                        </Link>
                      )}
                      {user.role === 'admin' && (
                        <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors">
                          <RiUserLine size={16} /> Admin Panel
                        </Link>
                      )}
                      <div className="border-t border-neutral-100 mt-1">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                          <RiLogoutBoxLine size={16} /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="px-4 py-1.5 text-sm font-semibold text-neutral-300 hover:text-white transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="px-4 py-1.5 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-500 transition-colors">
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile controls */}
            <div className="flex md:hidden items-center gap-1">
              <button onClick={() => setSearchOpen(o => !o)} className="p-2 text-neutral-300 hover:text-white">
                <RiSearchLine size={20} />
              </button>
              <button onClick={() => setMobileOpen(o => !o)} className="p-2 text-neutral-300 hover:text-white">
                {mobileOpen ? <RiCloseLine size={22} /> : <RiMenuLine size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Category Nav ── */}
        <div className="border-t border-navy-800 bg-navy-800">
          <div className="max-w-screen-xl mx-auto px-4">
            <nav className="hidden md:flex items-center gap-0.5 h-10 overflow-x-auto scrollbar-hide">
              {NAV_PRIMARY.map(cat => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className={`px-3.5 py-1 text-sm font-semibold whitespace-nowrap rounded transition-colors ${
                    isActive(cat.slug)
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-300 hover:text-white hover:bg-navy-700'
                  }`}
                >
                  {cat.label}
                </Link>
              ))}

              {/* More dropdown */}
              <div className="relative ml-0.5" ref={moreMenuRef}>
                <button
                  onClick={() => setMoreMenu(o => !o)}
                  className="flex items-center gap-1 px-3.5 py-1 text-sm font-semibold text-neutral-300 hover:text-white hover:bg-navy-700 rounded transition-colors"
                >
                  More <RiArrowDownSLine size={14} className={`transition-transform ${moreMenu ? 'rotate-180' : ''}`} />
                </button>
                {moreMenu && (
                  <div className="absolute left-0 top-full mt-1 w-44 bg-white rounded-xl shadow-dropdown border border-neutral-100 py-1 z-100 animate-slide-down">
                    {NAV_MORE.map(cat => (
                      <Link
                        key={cat.slug}
                        to={`/category/${cat.slug}`}
                        className="flex items-center justify-between px-4 py-2.5 text-sm text-neutral-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
                      >
                        {cat.label} <RiArrowRightLine size={12} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>

        {/* ── Breaking News Ticker ── */}
        {ticker.length > 0 && (
          <div className="bg-primary-700 border-t border-primary-600">
            <div className="max-w-screen-xl mx-auto px-4">
              <div className="flex items-center gap-3 h-8">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-cyan-400 text-xs font-bold uppercase tracking-widest">Live</span>
                </div>
                <div className="w-px h-4 bg-primary-500 flex-shrink-0" />
                <div className="flex-1 overflow-hidden">
                  <p className="text-white text-xs font-medium truncate animate-fade-in" key={tickerIdx}>
                    {ticker[tickerIdx]?.title}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  {ticker.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setTickerIdx(i)}
                      className={`w-1.5 h-1.5 rounded-full transition-colors ${i === tickerIdx ? 'bg-white' : 'bg-primary-400'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Search overlay ── */}
        {searchOpen && (
          <div className="border-t border-navy-700 bg-navy-800" ref={searchRef}>
            <div className="max-w-screen-xl mx-auto px-4 py-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <RiSearchLine className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search articles, topics, categories..."
                  value={searchQuery}
                  onChange={e => handleSearchInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-navy-700 text-white placeholder-neutral-400 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                {searching && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </form>

              {searchResults.length > 0 && (
                <div className="mt-2 bg-white rounded-xl shadow-dropdown border border-neutral-100 overflow-hidden">
                  {searchResults.map(art => (
                    <Link
                      key={art.id}
                      to={`/article/${art.slug}`}
                      onClick={() => { setSearchOpen(false); setSearchQuery(''); setSearchResults([]); }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 transition-colors border-b border-neutral-50 last:border-0"
                    >
                      {art.thumbnail && (
                        <img src={art.thumbnail} alt="" className="w-12 h-9 object-cover rounded flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-navy-900 line-clamp-1">{art.title}</p>
                        <p className="text-xs text-neutral-500">{art.category_name}</p>
                      </div>
                    </Link>
                  ))}
                  <button
                    onClick={handleSearchSubmit}
                    className="w-full py-2.5 text-sm font-semibold text-primary-600 hover:bg-primary-50 transition-colors text-center flex items-center justify-center gap-2"
                  >
                    See all results <RiArrowRightLine size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ── Mobile Menu ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[999] bg-navy-950/95 md:hidden flex flex-col animate-fade-in overflow-y-auto">
          <div className="flex items-center justify-between px-4 py-4 border-b border-navy-800">
            <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
              <div className="w-8 h-8 bg-primary-600 rounded flex items-center justify-center">
                <span className="text-white font-bold text-sm">I</span>
              </div>
              <span className="text-white font-bold text-lg">isooko</span>
            </Link>
            <button onClick={() => setMobileOpen(false)} className="p-2 text-neutral-400 hover:text-white">
              <RiCloseLine size={24} />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6">
            <p className="text-neutral-500 text-xs font-semibold uppercase tracking-widest mb-3">Categories</p>
            <div className="grid grid-cols-2 gap-2">
              {ALL_CATEGORIES.map(cat => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className={`px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    isActive(cat.slug)
                      ? 'bg-primary-600 text-white'
                      : 'bg-navy-800 text-neutral-200 hover:bg-navy-700'
                  }`}
                >
                  {cat.label}
                </Link>
              ))}
            </div>

            <div className="mt-8 border-t border-navy-800 pt-6">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src={user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.full_name}`}
                      alt={user.full_name}
                      className="w-10 h-10 rounded-full border border-navy-600"
                    />
                    <div>
                      <p className="text-white font-semibold text-sm">{user.full_name}</p>
                      <p className="text-neutral-400 text-xs">{user.email}</p>
                    </div>
                  </div>
                  <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-navy-800 rounded-xl text-sm text-neutral-200 hover:bg-navy-700">
                    <RiDashboardLine size={16} /> Dashboard
                  </Link>
                  <Link to="/bookmarks" className="flex items-center gap-3 px-4 py-3 bg-navy-800 rounded-xl text-sm text-neutral-200 hover:bg-navy-700">
                    <RiBookmarkLine size={16} /> Bookmarks
                  </Link>
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 bg-navy-800 rounded-xl text-sm text-neutral-200 hover:bg-navy-700">
                    <RiLogoutBoxLine size={16} /> Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Link to="/login" className="block w-full text-center px-4 py-3 bg-navy-800 text-white font-semibold rounded-xl hover:bg-navy-700 transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="block w-full text-center px-4 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-500 transition-colors">
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
