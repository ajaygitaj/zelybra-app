import { VendorPortalController } from '@/backend/modules/vendor-portal/vendor-portal.controller';
export const dynamic = 'force-dynamic';
export const GET = VendorPortalController.getConversationMessages;
export const POST = VendorPortalController.sendConversationMessage;
