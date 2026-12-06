import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  Link2,
  QrCode,
  ShieldCheck,
  Sparkles,
  Zap,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';

const features = [
  {
    icon: Zap,
    title: 'Fast and easy',
    description: 'Turn long URLs into clean, shareable links in seconds.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by design',
    description: 'Your account and links stay private, protected by secure authentication.',
  },
  {
    icon: LayoutDashboard,
    title: 'Your links, organized',
    description: 'Manage, update, and find all your links from one simple dashboard.',
  },
  {
    icon: BarChart3,
    title: 'Know what works',
    description: 'Track clicks and understand how people engage with your links.',
  },
  {
    icon: Link2,
    title: 'Make it yours',
    description: 'Create memorable custom aliases that are easy to recognize and share.',
  },
  {
    icon: QrCode,
    title: 'Ready to scan',
    description: 'Generate downloadable QR codes for your shortened links.',
  },
];

export default function HeroSection() {
  const { token } = useAuth();

  return (
    <div className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-copy">
            <div className="landing-badge"><Sparkles size={15} /> Links, made smarter</div>
            <h1>Smart URL<br /><span>Shortener</span></h1>
            <p className="landing-lead">
              Make your long links short, simple, and shareable. Manage your links,
              track clicks, and understand your audience with Shortly.
            </p>
            <p className="landing-description">
              Shortly brings link creation and performance insights together, so you
              can share with confidence and keep everything organized.
            </p>
            <div className="landing-actions">
              {token ? (
                <Link className="landing-button landing-button-primary" to="/dashboard">
                  Go to Dashboard <ArrowRight size={18} />
                </Link>
              ) : (
                <>
                  <Link className="landing-button landing-button-primary" to="/register">
                    Get Started <ArrowRight size={18} />
                  </Link>
                  <Link className="landing-button landing-button-secondary" to="/login">
                    Login
                  </Link>
                </>
              )}
            </div>
            <div className="landing-trust"><Check size={15} /> Free to get started <span /> No setup required</div>
          </div>

          <div className="link-animation" aria-label="A long URL transforms into a short Shortly link">
            <div className="animation-glow" />
            <div className="animation-label"><span className="live-dot" /> LINK TRANSFORMATION</div>
            <div className="link-demo-card">
              <span className="link-demo-caption">YOUR LONG LINK</span>
              <div className="link-demo-url long-url">
                <Link2 size={17} />
                <span>yourwebsite.com/blog/how-to-grow-your-business</span>
              </div>
              <div className="transformation-track"><span className="track-line" /><span className="track-node"><ArrowRight size={15} /></span></div>
              <span className="link-demo-caption">SHORTLY LINK</span>
              <div className="link-demo-url short-url">
                <Link2 size={17} />
                <span>shortly.link/grow</span>
                <Check className="demo-check" size={17} />
              </div>
              <div className="demo-footer"><span><Zap size={14} /> Ready to share</span><span>short &amp; memorable</span></div>
            </div>
            <div className="floating-stat"><BarChart3 size={17} /><div><strong>Link insights</strong><small>Clicks at a glance</small></div></div>
            <div className="floating-spark"><Sparkles size={18} /></div>
          </div>
        </div>
        <div className="hero-bottom-fade" />
      </section>

      <section className="why-section">
        <div className="why-heading">
          <span className="section-eyebrow">Everything you need to share smarter</span>
          <h2>Why Choose Shortly?</h2>
          <p>Simple link management, thoughtful security, and useful insights—all in one place.</p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, description }, index) => (
            <article className="feature-card" key={title} style={{ '--feature-index': index }}>
              <div className="feature-icon"><Icon size={21} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="landing-bottom-cta">
          <div>
            <span className="section-eyebrow">Your next link starts here</span>
            <h2>Ready to make every link count?</h2>
          </div>
          <Link className="landing-button landing-button-primary" to={token ? '/dashboard' : '/register'}>
            {token ? 'Go to Dashboard' : 'Get Started'} <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
