import { AdminController } from '@/backend/modules/admin/admin.controller';
export const dynamic = 'force-dynamic';
export const GET = AdminController.listPackages;
export const POST = AdminController.createPackage;
