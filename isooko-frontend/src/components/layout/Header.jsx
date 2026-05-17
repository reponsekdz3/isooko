import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { RiMenuLine, RiSearchLine, RiUserLine, RiLogoutBoxLine } from 'react-icons/ri';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const query = e.target.elements.search.value.trim();
    if (query) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-4">
            <a href="/" className="flex items-center space-x-2">
              <span className="text-primary-600 font-bold text-xl">Isooko</span>
              <span className="text-gray-500">News Hub</span>
            </a>
            
            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100"
              onClick={() => {}}
            >
              <RiMenuLine size={24} />
            </button>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            {/* Search */}
            <form onSubmit={handleSearch} className="relative w-[300px]">
              <input
                type="text"
                name="search"
                placeholder="Search news..."
                className="w-full px-4 py-2 pl-10 pr-4 rounded-full border border-gray-300 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <RiSearchLine size={20} />
              </div>
            </form>
            
            {/* Navigation links */}
            <nav className="space-x-4">
              <a href="/world" className="text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-2 rounded-lg hover:bg-gray-50">
                World
              </a>
              <a href="/technology" className="text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-2 rounded-lg hover:bg-gray-50">
                Technology
              </a>
              <a href="/business" className="text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-2 rounded-lg hover:bg-gray-50">
                Business
              </a>
              <a href="/sports" className="text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-2 rounded-lg hover:bg-gray-50">
                Sports
              </a>
            </nav>
          </div>
          
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                <button
                  className="p-2 rounded-full hover:bg-gray-100"
                  onClick={logout}
                >
                  <RiLogoutBoxLine size={20} />
                </button>
                <img
                  src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
                  alt={user.username}
                  className="h-8 w-8 rounded-full border border-gray-200"
                />
              </>
            ) : (
              <>
                <a href="/login" className="px-4 py-2 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors">
                  Login
                </a>
                <a href="/register" className="ml-2 px-4 py-2 rounded-lg border border-primary-300 text-primary-600 font-medium hover:bg-primary-50 transition-colors">
                  Sign Up
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;