import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Link as LinkIcon, Home, RotateCcw } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="py-16 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        {/* Error Icon */}
        <div className="mb-8 flex justify-center">
          <div className="bg-red-100 rounded-full p-6">
            <LinkIcon className="w-16 h-16 text-red-600" />
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-4xl font-bold text-slate-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-slate-800 mb-2">URL Not Found</h2>
        <p className="text-slate-600 mb-8 text-lg">
          This short URL doesn't exist or may have been deleted. Please check the URL and try again.
        </p>

        {/* Error Details */}
        <div className="bg-white rounded-lg p-4 mb-8 text-left border border-slate-200">
          <p className="text-sm text-slate-600 mb-2">
            <span className="font-semibold">Possible reasons:</span>
          </p>
          <ul className="text-sm text-slate-600 space-y-1 ml-4">
            <li>• The short code may be incorrect or misspelled</li>
            <li>• The URL may have been deleted by its creator</li>
            <li>• The link may have expired</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <Home className="w-5 h-5" />
            <span>Go Home</span>
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold px-6 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Go Back</span>
          </button>
        </div>

        {/* Additional Help */}
        <div className="mt-8 pt-8 border-t border-slate-200">
          <p className="text-slate-600 text-sm">
            Need help? Check your email for the correct URL or{' '}
            <Link to="/" className="text-blue-600 hover:text-blue-700 font-semibold">
              create a new short URL
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
