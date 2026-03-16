import VendorNavigation from '@/components/vendor/VendorNavigation';
import { ReactNode } from 'react';

export default function VendorLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 md:flex-row">
      <VendorNavigation />
      <main className="flex-1 w-full pb-20 md:pb-0 md:pl-64">
        {/* pb-20 on mobile to clear bottom nav, pl-64 on desktop for sidebar */}
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
