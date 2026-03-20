import { AdminController } from '@/backend/modules/admin/admin.controller';
export const dynamic = 'force-dynamic';
export const GET = AdminController.getVendor;
export const PATCH = AdminController.updateVendor;
export const DELETE = AdminController.deleteVendor;
