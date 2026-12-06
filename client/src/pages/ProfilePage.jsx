import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { token, user, logout } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return (
    <div className="dashboard-shell">
      <div className="page-heading"><div><p className="eyebrow">Account</p><h1>Profile</h1></div></div>
      <div className="profile-card">
        <div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'S'}</div>
        <div><strong>{user?.name}</strong><span>{user?.email}</span></div>
        <button className="secondary-button" onClick={logout}>Sign out</button>
      </div>
    </div>
  );
}
