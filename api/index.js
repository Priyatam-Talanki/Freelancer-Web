import { handleApiRequest } from '../server/handler.mjs';

export default async function handler(req, res) {
  const urlObj = new URL(req.url || '/', 'http://localhost');
  const rewrittenPath = urlObj.searchParams.get('__orion_path');
  if (rewrittenPath && (urlObj.pathname === '/api/index' || urlObj.pathname === '/api')) {
    urlObj.searchParams.delete('__orion_path');
    const qs = urlObj.searchParams.toString();
    req.url = `/api/${rewrittenPath.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
  }
  return handleApiRequest(req, res);
}
