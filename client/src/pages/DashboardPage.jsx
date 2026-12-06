import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BarChart3, Copy, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { urlAPI } from '../services/api';
import URLShortenForm from '../components/URLShortenForm';
import ResultCard from '../components/ResultCard';

export default function DashboardPage() {
  const { token } = useAuth();
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createdData, setCreatedData] = useState(null);

  useEffect(() => {
    if (token) loadUrls();
  }, [token]);

  const loadUrls = async () => {
    setLoading(true);
    try {
      const page = await urlAPI.getAllURLs();
      setUrls(page.content || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not load URLs');
    } finally {
      setLoading(false);
    }
  };

  if (!token) return <Navigate to="/login" replace />;

  const handleURLShortened = (data) => {
    setCreatedData(data);
    setShowForm(false);
    toast.success('Short URL created');
    loadUrls();
  };

  const remove = async (code) => {
    if (!window.confirm(`Delete "${code}"?`)) return;
    try {
      await urlAPI.deleteURL(code);
      toast.success('URL deleted');
      loadUrls();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete URL');
    }
  };

  const copy = async (value) => {
    await navigator.clipboard.writeText(value);
    toast.success('Copied to clipboard');
  };

  const totalClicks = urls.reduce((sum, item) => sum + (item.clickCount || 0), 0);

  return (
    <div className="dashboard-shell">
      <div className="page-heading">
        <div><p className="eyebrow">Overview</p><h1>Your links</h1></div>
        <button className="primary-button compact" onClick={() => setShowForm(true)}><Plus /> Create link</button>
      </div>
      <div className="stat-grid">
        <div className="stat-card"><span>Total links</span><strong>{urls.length}</strong></div>
        <div className="stat-card"><span>Total clicks</span><strong>{totalClicks}</strong></div>
      </div>

      {showForm && (
        <section className="create-card">
          <h2>Create a short link</h2>
          <URLShortenForm
            onURLShortened={handleURLShortened}
            onLoadingChange={setIsCreating}
            isLoading={isCreating}
            showAdvancedOptions
            onCancel={() => setShowForm(false)}
          />
        </section>
      )}

      {createdData && <div className="dashboard-result"><ResultCard data={createdData} /></div>}

      {loading ? <div className="empty-state">Loading links...</div> : urls.length === 0 ? (
        <div className="empty-state"><h2>No links yet</h2><p>Create your first short URL.</p></div>
      ) : (
        <div className="url-table">
          {urls.map((item) => (
            <article className="url-row" key={item.shortCode}>
              <div className="url-main"><span className="url-domain">Shortly</span><strong>{item.shortUrl}</strong><small>{item.originalUrl}</small></div>
              <div className="url-meta"><span>{item.clickCount || 0} clicks</span><span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}</span></div>
              <div className="row-actions">
                <button title="Copy" onClick={() => copy(item.shortUrl)}><Copy /></button>
                <a title="Open" href={item.originalUrl} target="_blank" rel="noreferrer"><ExternalLink /></a>
                <Link title="Statistics" to={`/dashboard/${item.shortCode}`}><BarChart3 /></Link>
                <button title="Delete" className="danger" onClick={() => remove(item.shortCode)}><Trash2 /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
