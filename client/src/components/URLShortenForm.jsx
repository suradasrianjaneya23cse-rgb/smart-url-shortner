import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { urlAPI } from '../services/api';
import { validateURL, validateShortCode, getErrorMessage } from '../utils/validators';
import { 
  Sparkles, 
  X, 
  Clipboard, 
  CheckCircle2, 
  Link as LinkIcon, 
  QrCode, 
  AlertCircle,
  CalendarDays,
  Lock
} from 'lucide-react';

export default function URLShortenForm({
  onURLShortened,
  onLoadingChange = () => {},
  isLoading = false,
  showAdvancedOptions = false,
  onCancel,
}) {
  const [url, setUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [password, setPassword] = useState('');
  const [generateQrCode, setGenerateQrCode] = useState(false);

  // Active feature panel: null, 'customLink', 'qrcode'
  const [activeTab, setActiveTab] = useState(null);
  const [errors, setErrors] = useState({});

  // Real-time URL validation check
  const urlValidation = validateURL(url);
  const isValidUrl = url.trim().length > 0 && urlValidation.valid;

  const handleURLChange = (e) => {
    setUrl(e.target.value);
    if (errors.url) setErrors(prev => ({ ...prev, url: null }));
  };

  const handleClear = () => {
    setUrl('');
    setErrors({});
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setUrl(text.trim());
          toast.info('Pasted URL from clipboard');
        }
      } else {
        toast.error('Clipboard access not available');
      }
    } catch (err) {
      toast.error('Failed to paste from clipboard');
    }
  };

  const toggleTab = (tabName) => {
    setActiveTab(prev => prev === tabName ? null : tabName);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!urlValidation.valid) {
      newErrors.url = urlValidation.error;
    }

    if (customAlias.trim()) {
      const codeValidation = validateShortCode(customAlias);
      if (!codeValidation.valid) {
        newErrors.customAlias = codeValidation.error;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Object.values(newErrors).forEach(err => err && toast.error(err));
      return;
    }

    try {
      setErrors({});
      onLoadingChange(true);

      const targetUrl = urlValidation.formattedURL || url;
      const data = await urlAPI.createShortURL(
        targetUrl, 
        customAlias.trim() || null,
        expiresAt || null,
        password || null
      );

      // Pass flag if QR code generation was toggled by user
      onURLShortened?.({ ...data, generateQrCode });

      // Reset form fields
      setUrl('');
      setCustomAlias('');
      setExpiresAt('');
      setPassword('');
      setGenerateQrCode(false);
      setActiveTab(null);
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      toast.error(errorMessage);
    } finally {
      onLoadingChange(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Input Row: URL Input + X + Paste + Shorten Now Button */}
      <div className="flex flex-col sm:flex-row items-stretch gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={url}
            onChange={handleURLChange}
            placeholder="https://example.com/very/long/url"
            className={`w-full px-4 py-3.5 bg-slate-50 border-2 rounded-xl text-slate-800 font-medium placeholder-slate-400 outline-none transition-all pr-24 ${
              errors.url
                ? 'border-red-500 ring-2 ring-red-100'
                : isValidUrl
                ? 'border-green-500 ring-2 ring-green-50'
                : 'border-slate-300 focus:border-blue-600 focus:bg-white'
            }`}
            disabled={isLoading}
          />

          {/* Right Action Icons inside Input Box */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-1.5">
            {url && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Clear input"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handlePaste}
              className="flex items-center space-x-1 text-xs font-semibold bg-slate-200 hover:bg-slate-300 text-slate-700 px-2.5 py-1.5 rounded-lg transition-colors"
              title="Paste from clipboard"
            >
              <Clipboard className="w-3.5 h-3.5 text-blue-600" />
              <span>Paste</span>
            </button>
          </div>
        </div>

        {/* Shorten Now Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-8 py-3.5 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-blue-500/20 disabled:opacity-50 flex-shrink-0"
        >
          {isLoading ? (
            <>
              <div className="spinner border-2 border-white border-t-transparent rounded-full w-5 h-5 animate-spin"></div>
              <span>Shortening...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              <span>Shorten Now</span>
            </>
          )}
        </button>
      </div>

      {/* Real-time Valid URL Indicator */}
      {isValidUrl && (
        <div className="flex items-center text-green-600 text-sm font-semibold animate-fadeIn -mt-3">
          <CheckCircle2 className="w-4 h-4 mr-1.5" />
          <span>Valid URL</span>
        </div>
      )}

      {errors.url && (
        <div className="flex items-center text-red-600 text-sm font-medium animate-fadeIn -mt-3">
          <AlertCircle className="w-4 h-4 mr-1.5" />
          <span>{errors.url}</span>
        </div>
      )}

      {/* Option Input Panel */}
      {activeTab && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl animate-fadeIn space-y-2">
          {activeTab === 'customLink' && (
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <LinkIcon className="w-4 h-4 text-blue-600" />
                Custom Short Link / Alias:
              </label>
              <input
                type="text"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value.toLowerCase())}
                placeholder="e.g. my-custom-alias"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">Alphanumeric characters, hyphens, underscores (min 3 chars)</p>
            </div>
          )}

          {activeTab === 'qrcode' && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <QrCode className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-semibold text-slate-700">
                  {generateQrCode ? 'QR Code Generation Enabled' : 'Click to enable QR Code'}
                </span>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${generateQrCode ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-600'}`}>
                {generateQrCode ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          )}

          {showAdvancedOptions && activeTab === 'expiration' && (
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              <span className="flex items-center gap-1.5 mb-2"><CalendarDays className="w-4 h-4 text-blue-600" /> Expiration date</span>
              <input
                type="datetime-local"
                value={expiresAt}
                min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
          )}

          {showAdvancedOptions && activeTab === 'password' && (
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              <span className="flex items-center gap-1.5 mb-2"><Lock className="w-4 h-4 text-blue-600" /> Link password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Set a password for this link"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
          )}
        </div>
      )}

      {/* Feature Selector Cards Grid (Custom Link & Generate QR Code) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        {/* Custom Link Card */}
        <button
          type="button"
          onClick={() => toggleTab('customLink')}
          className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer ${
            activeTab === 'customLink' || customAlias
              ? 'border-blue-600 bg-blue-50/50 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className={`p-2 rounded-lg ${activeTab === 'customLink' || customAlias ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
            <LinkIcon className="w-5 h-5" />
          </div>
          <span className={`text-xs font-bold ${activeTab === 'customLink' || customAlias ? 'text-blue-700' : 'text-slate-700'}`}>
            Custom Link
          </span>
        </button>

        {/* Generate QR Code Card */}
        <button
          type="button"
          onClick={() => {
            const nextState = !generateQrCode;
            setGenerateQrCode(nextState);
            if (nextState) {
              setActiveTab('qrcode');
            } else if (activeTab === 'qrcode') {
              setActiveTab(null);
            }
          }}
          className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer ${
            generateQrCode
              ? 'border-amber-500 bg-amber-50/50 shadow-sm'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className={`p-2 rounded-lg ${generateQrCode ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'}`}>
            <QrCode className="w-5 h-5" />
          </div>
          <span className={`text-xs font-bold ${generateQrCode ? 'text-amber-700' : 'text-slate-700'}`}>
            Generate QR Code
          </span>
        </button>

        {showAdvancedOptions && (
          <>
            <button
              type="button"
              onClick={() => toggleTab('expiration')}
              className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer ${
                activeTab === 'expiration' || expiresAt
                  ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${activeTab === 'expiration' || expiresAt ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                <CalendarDays className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">Set expiration</span>
            </button>

            {/* <button
              type="button"
              onClick={() => toggleTab('password')}
              className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 transition-all cursor-pointer ${
                activeTab === 'password' || password
                  ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${activeTab === 'password' || password ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                <Lock className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">Password protect</span>
            </button> */}
          </>
        )}
      </div>
      {onCancel && (
        <div className="flex justify-end">
          <button type="button" onClick={onCancel} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}
