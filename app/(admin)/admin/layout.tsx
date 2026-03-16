import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import AdminSidebar from './AdminSidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // DEV PREVIEW BYPASS — remove before production
  const isDevPreview = process.env.NODE_ENV === 'development' && process.env.ADMIN_DEV_PREVIEW === 'true';

  let userName = 'Dev Admin';

  if (!isDevPreview) {
    const headersList = await headers();
    let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
    try {
      session = await auth.api.getSession({ headers: headersList });
    } catch {
      redirect('/');
    }

    if (!session?.user || (session.user as { role?: string }).role !== 'admin') {
      redirect('/');
    }

    userName = session.user.name ?? session.user.email ?? 'Admin';
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <AdminSidebar userName={userName} />
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">Zelybra Admin</h1>
            {isDevPreview && (
              <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">Dev Preview</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
              <span className="text-white text-sm font-bold">{userName[0].toUpperCase()}</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-slate-800">{userName}</p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
          </div>
        </header>
        <main className="flex-1 p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
