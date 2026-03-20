import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { adminAuth } from '@/backend/config/admin-auth.config';
import AdminSidebar from '@/zelybra-admin/components/layout/AdminSidebar';
import AdminHeader from '@/zelybra-admin/components/layout/AdminHeader';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isDevPreview = process.env.NODE_ENV === 'development' && process.env.ADMIN_DEV_PREVIEW === 'true';

  let userName = 'Dev Admin';

  if (!isDevPreview) {
    const headersList = await headers();
    let session: Awaited<ReturnType<typeof adminAuth.api.getSession>> = null;
    try {
      session = await adminAuth.api.getSession({ headers: headersList });
    } catch {
      redirect('/admin-login');
    }

    if (!session?.user || (session.user as { role?: string }).role !== 'admin') {
      redirect('/admin-login');
    }

    userName = session.user.name ?? session.user.email ?? 'Admin';
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <AdminSidebar userName={userName} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AdminHeader userName={userName} isDevPreview={isDevPreview} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
