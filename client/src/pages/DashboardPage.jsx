import React, { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AlertCircle, BarChart3, Copy, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getBackendRedirectUrl, urlAPI } from '../services/api';
import URLShortenForm from '../components/URLShortenForm';
import ResultCard from '../components/ResultCard';

export default function DashboardPage() {
  const { token } = useAuth();
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createdData, setCreatedData] = useState(null);
  const [shortURL, setShortURL] = useState('');
  const [visitError, setVisitError] = useState('');
  const [isVisiting, setIsVisiting] = useState(false);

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

  useEffect(() => {
    if (!token) return undefined;
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') loadUrls();
    };
    window.addEventListener('focus', refreshOnReturn);
    document.addEventListener('visibilitychange', refreshOnReturn);
    return () => {
      window.removeEventListener('focus', refreshOnReturn);
      document.removeEventListener('visibilitychange', refreshOnReturn);
    };
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;

  const handleURLShortened = (data) => {
    setCreatedData(data);
    setShowForm(false);
    setShowVisitForm(false);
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

  const visitShortURL = async (event) => {
    event.preventDefault();
    setVisitError('');

    let parsedURL;
    try {
      parsedURL = new URL(shortURL.trim());
    } catch {
      setVisitError('Enter a valid shortened URL, including http:// or https://.');
      return;
    }

    if (!['http:', 'https:'].includes(parsedURL.protocol) || parsedURL.username || parsedURL.password) {
      setVisitError('Enter a valid Shortly URL.');
      return;
    }

    const pathSegments = parsedURL.pathname.split('/').filter(Boolean);
    let shortCode;
    try {
      shortCode = decodeURIComponent(pathSegments[0] || '');
    } catch {
      setVisitError('The shortened URL format is invalid.');
      return;
    }
    if (pathSegments.length !== 1 || !/^[a-zA-Z0-9_-]+$/.test(shortCode)) {
      setVisitError('The shortened URL format is invalid.');
      return;
    }

    const password = parsedURL.searchParams.get('password') || '';
    setIsVisiting(true);
    try {
      await urlAPI.validateShortURL(shortCode, password);
      window.location.assign(getBackendRedirectUrl(shortCode, password));
    } catch (error) {
      setVisitError(error.response?.data?.message || 'Could not validate this shortened URL.');
      setIsVisiting(false);
    }
  };

  const totalClicks = urls.reduce((sum, item) => sum + (item.clickCount || 0), 0);

  return (
    <div className="dashboard-shell">
      <div className="page-heading">
        <div><p className="eyebrow">Overview</p><h1>Your links</h1></div>
        <div className="dashboard-actions">
          <button className="primary-button compact" onClick={() => { setShowForm(!showForm); setShowVisitForm(false); }}><Plus /> Create Link</button>
          <button className="secondary-button compact" onClick={() => { setShowVisitForm(!showVisitForm); setShowForm(false); setVisitError(''); }}><ExternalLink /> Visit Short URL</button>
        </div>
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

      {showVisitForm && (
        <section className="create-card">
          <h2>Visit a short link</h2>
          <form onSubmit={visitShortURL}>
            <label htmlFor="short-url-input">Shortened URL</label>
            <div className="visit-form-row">
              <input
                id="short-url-input"
                type="url"
                placeholder="Enter your shortened URL"
                value={shortURL}
                onChange={(event) => setShortURL(event.target.value)}
                required
              />
              <button className="primary-button" type="submit" disabled={isVisiting}>
                {isVisiting ? 'Checking...' : 'Visit URL'}
              </button>
            </div>
            {visitError && <p className="visit-error" role="alert"><AlertCircle /> {visitError}</p>}
          </form>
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
