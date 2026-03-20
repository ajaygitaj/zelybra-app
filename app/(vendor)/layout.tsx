import VendorNavigation from '@/zelybra-vendor/components/layout/VendorSidebar';
import { vendorAuth } from '@/backend/config/vendor-auth.config';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';

export default async function VendorLayout({ children }: { children: ReactNode }) {
  const session = await vendorAuth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect('/vendor/login');
  const role = (session.user as { role?: string }).role;
  if (role !== 'vendor') redirect('/vendor/login');

  return (
    <div className="flex flex-col min-h-screen bg-[#F7F8FA] md:flex-row">
      <VendorNavigation />
      <main className="flex-1 w-full pt-16 pb-20 md:pt-0 md:pb-0 md:pl-64">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
