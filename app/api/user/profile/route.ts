import { UserController } from '@/backend/modules/users/user.controller';
export const dynamic = 'force-dynamic';
export const GET = UserController.getProfile;
export const PATCH = UserController.updateProfile;
