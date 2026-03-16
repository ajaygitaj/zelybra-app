// Root page — renders the full SPA shell (client-side routing preserved)
// Server component that bootstraps the client app
import { ClientApp } from '@/components/ClientApp';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return <ClientApp />;
}
