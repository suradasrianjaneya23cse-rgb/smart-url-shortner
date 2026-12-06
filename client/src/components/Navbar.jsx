import React from 'react';
import { Link } from 'react-router-dom';
import { Link as LinkIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/'); };
  return (
    <header className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 cursor-pointer hover:opacity-90 transition-opacity">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <LinkIcon className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">Shortly</span>
          </Link>

          {token ? (
            <nav className="navbar-actions">
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/profile">Profile</Link>
              <button onClick={signOut}>Sign out</button>
              <span className="nav-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'S'}</span>
            </nav>
          ) : (
            <nav className="navbar-actions"><Link to="/login">Sign in</Link><Link className="nav-primary" to="/register">Get started</Link></nav>
          )}
        </div>
      </div>
    </header>
  );
}
