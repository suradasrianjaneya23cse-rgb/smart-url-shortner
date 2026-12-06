import React from 'react';
import { Link } from 'react-router-dom';
import { Link2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-footer-inner">
        <Link className="footer-brand" to="/"><span><Link2 size={18} /></span> Shortly</Link>
        <p>Short links. Clear insights. Better sharing.</p>
        <span className="footer-copyright">© {new Date().getFullYear()} Shortly</span>
      </div>
    </footer>
  );
}
