import React from 'react';
import AdminSidebar from '../components/layout/AdminSidebar';

function AdminDashboardPage() {
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <p className="mt-4 text-gray-600">Manage articles, categories, and users here.</p>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
