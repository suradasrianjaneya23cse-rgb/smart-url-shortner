// URL validation utilities

export const validateURL = (url) => {
  if (!url || !url.trim()) {
    return { valid: false, error: 'URL is required' };
  }

  let urlToCheck = url.trim();

  // Add https:// if no protocol
  if (!urlToCheck.startsWith('http://') && !urlToCheck.startsWith('https://')) {
    urlToCheck = 'https://' + urlToCheck;
  }

  try {
    new URL(urlToCheck);
    return { valid: true, error: null, formattedURL: urlToCheck };
  } catch (error) {
    return { valid: false, error: 'Please enter a valid URL' };
  }
};

export const validateShortCode = (code) => {
  if (!code || !code.trim()) {
    return { valid: true, error: null }; // Empty is ok (will be auto-generated)
  }

  const trimmedCode = code.trim();

  if (trimmedCode.length < 3) {
    return { valid: false, error: 'Short code must be at least 3 characters' };
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(trimmedCode)) {
    return { valid: false, error: 'Short code can only contain letters, numbers, hyphens, and underscores' };
  }

  return { valid: true, error: null, sanitizedCode: trimmedCode.toLowerCase() };
};

export const getErrorMessage = (error) => {
  if (typeof error === 'string') {
    return error;
  }

  if (error.response?.data?.error) {
    return error.response.data.error;
  }

  if (error.message) {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
};

// Format URL for display
export const formatURLForDisplay = (url, maxLength = 60) => {
  if (url.length <= maxLength) {
    return url;
  }
  return url.substring(0, maxLength) + '...';
};

// Copy text to clipboard with error handling
export const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return { success: true, error: null };
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return { success: true, error: null };
    }
  } catch (error) {
    return { success: false, error: 'Failed to copy to clipboard' };
  }
};

// Validate short URL format
export const isValidShortURL = (url) => {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
};

// Extract short code from URL
export const extractShortCode = (shortURL) => {
  try {
    const url = new URL(shortURL);
    return url.pathname.substring(1); // Remove leading slash
  } catch (error) {
    return null;
  }
};
