import { AdminController } from '@/backend/modules/admin/admin.controller';
export const dynamic = 'force-dynamic';
export const GET = AdminController.listUsers;
export const PATCH = AdminController.updateUser;
