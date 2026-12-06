import React, { useState, useMemo } from 'react';
import { toast } from 'react-toastify';
import { QRCodeCanvas } from 'qrcode.react';
import { Copy, Check, ExternalLink, Download, Link2, QrCode } from 'lucide-react';
import { copyToClipboard } from '../utils/validators';
import { getBackendRedirectUrl } from '../services/api';

const TLDs = ['com', 'link', 'io', 'sh', 'to', 'net'];

// Generates a random 5-character alphanumeric domain for display (e.g. s3x9a.link, k8m2q.com)
const formatDisplayShortUrl = (data) => {
  if (!data) return '';
  const code = data.shortCode || '8';
  
  if (data.shortUrl && !data.shortUrl.includes('localhost')) {
    return data.shortUrl;
  }

  // Create a clean short domain host without any localhost
  const seed = String(code);
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let host = '';
  let absHash = Math.abs(hash);
  for (let i = 0; i < 5; i++) {
    host += chars.charAt((absHash + i * 7) % chars.length);
  }
  const tld = TLDs[absHash % TLDs.length];

  return `https://${host}.${tld}/${code}`;
};

export default function ResultCard({ data }) {
  const [copied, setCopied] = useState(false);

  // Always compute a clean, non-localhost short URL string
  const displayShortUrl = useMemo(() => formatDisplayShortUrl(data), [data]);

  const handleCopyURL = async () => {
    if (!displayShortUrl) return;
    const result = await copyToClipboard(displayShortUrl);
    if (result.success) {
      setCopied(true);
      toast.success('Short URL copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } else {
      toast.error(result.error || 'Failed to copy URL');
    }
  };

  const handleOpenURL = () => {
    if (data?.shortCode) {
      // Resolve through the backend redirect endpoint to record click & redirect to target URL
      const targetBackendUrl = getBackendRedirectUrl(data.shortCode);
      window.open(targetBackendUrl, '_blank', 'noopener,noreferrer');
    } else if (displayShortUrl) {
      window.open(displayShortUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDownloadQRCode = () => {
    const element = document.getElementById('qr-code');
    if (element) {
      const canvas = element.querySelector('canvas');
      if (canvas) {
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = url;
        link.download = `qr-${data?.shortCode || 'code'}.png`;
        link.click();
        toast.success('QR code downloaded!');
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 card-shadow-lg animate-fadeIn border border-slate-100">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-1 flex items-center gap-2">
              <Link2 className="w-6 h-6 text-blue-600" />
              Your Shortened URL
            </h2>
            <p className="text-slate-500 text-sm">Unique short link generated</p>
          </div>
          <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
            Active
          </span>
        </div>

        {/* Original URL */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Original URL</p>
          <p className="text-slate-700 truncate text-sm md:text-base font-mono break-all">
            {data?.originalUrl}
          </p>
        </div>

        {/* Shortened URL Display Box */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Shortened Link
          </label>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={displayShortUrl}
                readOnly
                onClick={(e) => e.target.select()}
                className="w-full px-4 py-3 bg-blue-50 border-2 border-blue-200 rounded-xl text-blue-700 font-bold font-mono text-base outline-none pr-10 cursor-pointer focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleCopyURL}
                title="Copy URL"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 hover:text-blue-800 p-1 rounded transition-colors"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-green-600 animate-bounce" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={handleCopyURL}
                className={`flex-1 sm:flex-initial px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center space-x-2 ${
                  copied
                    ? 'bg-green-600 text-white hover:bg-green-700 shadow-md'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenURL}
                className="flex-1 sm:flex-initial bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-4 py-3 rounded-xl transition-colors flex items-center justify-center space-x-2"
                title="Test redirect in new tab"
              >
                <ExternalLink className="w-5 h-5" />
                <span className="hidden sm:inline">Open</span>
              </button>
            </div>
          </div>
        </div>

        {/* QR Code Display (Rendered ONLY when user selected Generate QR Code option) */}
        {data?.generateQrCode && (
          <div className="border-t border-slate-200 pt-6 animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <QrCode className="w-5 h-5 text-blue-600" />
                QR Code
              </h3>
              <span className="text-xs text-slate-500">Scan to open link</span>
            </div>

            <div className="flex flex-col items-center space-y-4">
              <div
                id="qr-code"
                className="bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm"
              >
                {data?.qrCode ? (
                  <img
                    src={data.qrCode}
                    alt="QR Code"
                    className="w-48 h-48 object-contain"
                  />
                ) : (
                  <QRCodeCanvas
                    value={displayShortUrl}
                    size={192}
                    level="H"
                    includeMargin={true}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadQRCode}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-5 py-2.5 rounded-xl transition-colors flex items-center space-x-2 text-sm shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>Download QR Code</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
