import React from 'react';
import { NavLink } from 'react-router-dom';

const AdminSidebar = () => {
  return (
    <aside className="w-64 bg-white border-r border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <span className="text-primary-600 font-bold text-xl">Admin</span>
          <span className="text-gray-500">Panel</span>
        </div>
      </div>
      <nav className="mt-6 space-y-2">
        <NavLink
          to="/admin/dashboard"
          className="flex items-center space-x-4 px-4 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
          end
        >
          <span className="text-primary-600">📊</span>
          <span>Dashboard</span>
        </NavLink>
        
        <NavLink
          to="/admin/articles"
          className="flex items-center space-x-4 px-4 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
          end
        >
          <span className="text-primary-600">📰</span>
          <span>Articles</span>
        </NavLink>
        
        <NavLink
          to="/admin/users"
          className="flex items-center space-x-4 px-4 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
          end
        >
          <span className="text-primary-600">👥</span>
          <span>Users</span>
        </NavLink>
        
        <NavLink
          to="/admin/categories"
          className="flex items-center space-x-4 px-4 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
          end
        >
          <span className="text-primary-600">🏷️</span>
          <span>Categories</span>
        </NavLink>
        
        <NavLink
          to="/admin/comments"
          className="flex items-center space-x-4 px-4 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
          end
        >
          <span className="text-primary-600">💬</span>
          <span>Comments</span>
        </NavLink>
      </nav>
      
      <div className="mt-auto p-6 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin"
            alt="Admin"
            className="h-10 w-10 rounded-full border border-gray-200"
          />
          <div>
            <h3 className="font-semibold text-gray-900">Admin User</h3>
            <p className="text-sm text-gray-500">Administrator</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;