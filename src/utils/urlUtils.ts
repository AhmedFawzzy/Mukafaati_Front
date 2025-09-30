import { API_CONFIG } from '@/config/api';

/**
 * Converts a relative file URL to an absolute URL by prepending the server domain
 * @param relativeUrl - The relative URL from the API (e.g., "/uploads/images/file.png")
 * @returns The absolute URL (e.g., "http://localhost:5062/uploads/images/file.png")
 */
export const getAbsoluteFileUrl = (relativeUrl: string | null | undefined): string | null => {
  if (!relativeUrl) {
    return null;
  }

  // If the URL is already absolute (starts with http:// or https://), return as is
  if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
    return relativeUrl;
  }

  // Ensure the relative URL starts with a slash
  const normalizedUrl = relativeUrl.startsWith('/') ? relativeUrl : `/${relativeUrl}`;
  
  // Remove trailing slash from base URL if present
  const baseUrl = API_CONFIG.BASE_URL.replace(/\/$/, '');
  
  return `${baseUrl}${normalizedUrl}`;
};

/**
 * Converts multiple relative file URLs to absolute URLs
 * @param urls - Array of relative URLs
 * @returns Array of absolute URLs
 */
export const getAbsoluteFileUrls = (urls: (string | null | undefined)[]): (string | null)[] => {
  return urls.map(url => getAbsoluteFileUrl(url));
};
