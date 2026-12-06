import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import { AuthProvider } from './context/AuthContext';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import DashboardPage from './pages/DashboardPage';
import DetailsPage from './pages/DetailsPage';
import ProfilePage from './pages/ProfilePage';
import RedirectPage from './pages/RedirectPage';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <div className="app-shell">
        <ToastContainer position="top-right" autoClose={3000} />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HeroSection />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/dashboard/:shortCode" element={<DetailsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/:shortCode" element={<RedirectPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}
