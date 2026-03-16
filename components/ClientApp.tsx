'use client';

import dynamic from 'next/dynamic';

// Load the SPA with SSR disabled — it uses localStorage extensively
const App = dynamic(() => import('../App'), { ssr: false });

export function ClientApp() {
  return <App />;
}
