import { AdminController } from '@/backend/modules/admin/admin.controller';
export const dynamic = 'force-dynamic';
export const POST = AdminController.searchSync;
export const DELETE = AdminController.removeFromSearch;
