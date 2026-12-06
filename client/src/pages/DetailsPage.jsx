import React, { useEffect, useState } from 'react';
import { Navigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { urlAPI } from '../services/api';

export default function DetailsPage() {
  const { token, user } = useAuth();
  const { shortCode } = useParams();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (token) urlAPI.getURLStats(shortCode).then(setStats).catch((e) => toast.error(e.response?.data?.message || 'Could not load statistics'));
  }, [token, shortCode]);

  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="dashboard-shell">
      <Link className="back-link" to="/dashboard">← Back to dashboard</Link>
      <div className="page-heading"><div><p className="eyebrow">Link analytics</p><h1>/{shortCode}</h1></div></div>
      {stats ? (
        <div className="details-grid">
          <div className="detail-card"><span>Total clicks</span><strong>{stats.clickCount}</strong></div>
          <div className="detail-card wide"><span>Destination</span><strong>{stats.originalUrl}</strong></div>
          <div className="detail-card"><span>Created</span><strong>{new Date(stats.createdAt).toLocaleString()}</strong></div>
          <div className="detail-card"><span>Expires</span><strong>{stats.expiresAt ? new Date(stats.expiresAt).toLocaleString() : 'Never'}</strong></div>
        </div>
      ) : <div className="empty-state">Loading statistics...</div>}
    </div>
  );
}
