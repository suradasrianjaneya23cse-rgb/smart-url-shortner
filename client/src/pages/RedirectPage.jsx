import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getBackendRedirectUrl } from '../services/api';
import NotFound from './NotFound';

export default function RedirectPage() {
  const { shortCode } = useParams();
  const [error, setError] = useState(false);
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!shortCode) setError(true);
  }, [shortCode]);

  const redirect = (event) => {
    event.preventDefault();
    window.location.assign(getBackendRedirectUrl(shortCode, password));
  };

  if (error) {
    return <NotFound />;
  }

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={redirect}>
        <h1>Continue to link</h1>
        <p>If this link is password-protected, enter the password.</p>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Leave blank if not protected" /></label>
        <button className="primary-button">Continue</button>
      </form>
    </div>
  );
}
