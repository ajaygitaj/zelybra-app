import { AdminController } from '@/backend/modules/admin/admin.controller';
export const dynamic = 'force-dynamic';
export const GET = AdminController.getPackage;
export const PATCH = AdminController.updatePackage;
export const DELETE = AdminController.deletePackage;
