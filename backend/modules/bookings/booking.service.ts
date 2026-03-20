/**
 * Booking Service — booking creation, status management, token calculation.
 */
import {
  getUserBookings, getVendorBookings, findBookingById,
  checkVendorConflicts, createBooking, updateBooking,
  findBookingOwner, getVendorProfileByUserId,
} from './booking.repository';
import type { CreateBookingInput, UpdateBookingInput } from '@/backend/validators/booking.validator';

const TOKEN_PERCENTAGE = 15;

export async function listBookingsForUser(userId: string, role: string, vendorId?: string) {
  if (role === 'vendor' && vendorId) {
    return getVendorBookings(vendorId);
  }
  return getUserBookings(userId);
}

export async function getBookingById(id: string) {
  return findBookingById(id);
}

export async function createNewBooking(userId: string, input: CreateBookingInput) {
  const vendorIds = input.vendor_selections.map((v) => v.vendor_id);

  const conflicting = await checkVendorConflicts(vendorIds, input.event_date);
  if (conflicting.length > 0) {
    return {
      error: 'One or more vendors are not available on the selected date',
      unavailable_vendor_ids: conflicting.map((c) => c.vendorId),
      statusCode: 409,
    };
  }

  const totalAmount = input.vendor_selections.reduce((s, v) => s + v.price, 0);
  const tokenAmount = Math.round(totalAmount * (TOKEN_PERCENTAGE / 100));

  const booking = await createBooking({
    userId,
    packageId: input.package_id ?? null,
    eventType: input.event_type,
    eventDate: input.event_date,
    city: input.city,
    guestCount: input.guest_count,
    totalAmount,
    tokenAmount,
    tokenPercentage: TOKEN_PERCENTAGE,
    specialRequests: input.special_requests,
    vendorSelections: input.vendor_selections,
  });

  return { booking };
}

export async function updateExistingBooking(
  id: string,
  userId: string,
  role: string,
  data: UpdateBookingInput,
) {
  const existing = await findBookingOwner(id);
  if (!existing) return { error: 'Booking not found', statusCode: 404 };
  if (existing.userId !== userId && role !== 'admin') {
    return { error: 'Forbidden', statusCode: 403 };
  }
  const booking = await updateBooking(id, data);
  return { booking };
}

export async function canAccessBooking(bookingId: string, userId: string, role: string) {
  const booking = await findBookingById(bookingId);
  if (!booking) return { allowed: false, booking: null };
  if (booking.userId === userId || role === 'admin') return { allowed: true, booking };

  // Check if assigned vendor
  const vendorProfile = await getVendorProfileByUserId(userId);
  const isAssigned = booking.vendors.some((bv) => bv.vendorId === vendorProfile?.id);
  return { allowed: isAssigned, booking };
}
