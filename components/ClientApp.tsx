'use client';

// Entry point that renders the existing SPA inside Next.js.
// 'use client' ensures the entire App tree is client-side rendered.
// Progressively migrate pages to file-based Next.js routes over time.
import App from '../App';

export { App as ClientApp };
