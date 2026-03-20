'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, { title: string; crumb: string }> = {
  '/admin':          { title: 'Dashboard',           crumb: 'Overview' },
  '/admin/vendors':  { title: 'Vendors',             crumb: 'Manage vendors' },
  '/admin/packages': { title: 'Packages',            crumb: 'Manage packages' },
  '/admin/bookings': { title: 'Bookings',            crumb: 'All bookings' },
  '/admin/featured': { title: 'Featured',            crumb: 'Featured listings' },
  '/admin/users':    { title: 'Users',               crumb: 'Platform users' },
  '/admin/settings': { title: 'Profile & Settings',  crumb: 'Account settings' },
};

function getPageInfo(pathname: string) {
  // Exact match first
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  // Prefix match for nested routes
  const match = Object.keys(PAGE_TITLES)
    .filter((k) => k !== '/admin' && pathname.startsWith(k))
    .sort((a, b) => b.length - a.length)[0];
  return match ? PAGE_TITLES[match] : { title: 'Admin', crumb: '' };
}

interface AdminHeaderProps {
  userName: string;
  isDevPreview: boolean;
}

export default function AdminHeader({ userName, isDevPreview }: AdminHeaderProps) {
  const pathname = usePathname();
  const { title, crumb } = getPageInfo(pathname);

  return (
    <header className="bg-white border-b border-slate-200 px-6 lg:px-8 py-0 flex items-center justify-between sticky top-0 z-10 shadow-sm h-16">
      {/* Left: page title */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-slate-900 leading-none">{title}</h1>
            {isDevPreview && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                Dev
              </span>
            )}
          </div>
          {crumb && <p className="text-xs text-slate-400 mt-0.5">{crumb}</p>}
        </div>
      </div>

      {/* Right: user avatar + name */}
      <Link
        href="/admin/settings"
        className="flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-slate-50 transition group"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm flex-shrink-0">
          <span className="text-white text-sm font-bold">{userName[0].toUpperCase()}</span>
        </div>
        <div className="hidden sm:block text-right">
          <p className="text-sm font-medium text-slate-800 group-hover:text-indigo-600 transition leading-none">{userName}</p>
          <p className="text-xs text-slate-400 mt-0.5">Administrator</p>
        </div>
      </Link>
    </header>
  );
}
