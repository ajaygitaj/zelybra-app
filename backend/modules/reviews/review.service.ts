/**
 * Review Service — review submission business logic.
 */
import { findEligibleBooking, findExistingReview, insertReview } from './review.repository';
import type { CreateReviewInput } from '@/backend/validators/review.validator';

export async function submitReview(userId: string, input: CreateReviewInput) {
  const eligible = await findEligibleBooking(input.vendorId, userId);
  if (!eligible.length) {
    return { error: 'You can only review vendors you have booked and paid for.', statusCode: 403 };
  }

  const bookingId = eligible[0].bookingId;
  const existing = await findExistingReview(bookingId, input.vendorId);
  if (existing.length) {
    return { error: 'You have already submitted a review for this booking.', statusCode: 409 };
  }

  const review = await insertReview({
    bookingId,
    vendorId: input.vendorId,
    userId,
    rating: input.rating,
    comment: input.comment,
    title: input.title,
  });

  return { review };
}
