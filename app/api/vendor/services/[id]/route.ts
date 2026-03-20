import { VendorPortalController } from '@/backend/modules/vendor-portal/vendor-portal.controller';
export const dynamic = 'force-dynamic';
export const GET = VendorPortalController.getService;
export const PATCH = VendorPortalController.updateService;
export const DELETE = VendorPortalController.deleteService;
