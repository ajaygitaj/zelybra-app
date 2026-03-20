/**
 * User Service — user profile and favorites business logic.
 */
import {
  findUserById, updateUser, getUserFavorites, addFavorite, removeFavorite,
} from './user.repository';
import type { UpdateProfileInput } from '@/backend/validators/user.validator';

export { findUserById, updateUser, getUserFavorites, addFavorite, removeFavorite };
