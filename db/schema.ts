import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  date,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ─────────────────────────────────────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum('user_role', ['user', 'vendor', 'admin']);
export const trustTierEnum = pgEnum('trust_tier', ['new', 'verified', 'curated']);
export const verificationStatusEnum = pgEnum('verification_status', [
  'pending',
  'under_review',
  'approved',
  'rejected',
]);
export const celebrationTypeEnum = pgEnum('celebration_type', [
  'wedding',
  'birthday',
  'anniversary',
  'baby_shower',
  'graduation',
  'engagement',
  'housewarming',
  'corporate_farewell',
  'other',
]);
export const packageTierEnum = pgEnum('package_tier', ['essential', 'premium', 'grand']);
export const bookingStatusEnum = pgEnum('booking_status', [
  'draft',
  'vendor_selection',
  'pending_payment',
  'token_paid',
  'confirmed',
  'event_day',
  'completed',
  'cancelled',
  'disputed',
]);
export const vendorBookingStatusEnum = pgEnum('vendor_booking_status', [
  'pending',
  'accepted',
  'rejected',
  'confirmed',
]);
export const availabilityStatusEnum = pgEnum('availability_status', [
  'available',
  'booked',
  'blocked',
]);
export const paymentTypeEnum = pgEnum('payment_type', [
  'token',
  'milestone',
  'final',
  'refund',
]);
export const paymentStatusEnum = pgEnum('payment_status', [
  'pending',
  'processing',
  'completed',
  'failed',
  'refunded',
]);
export const messageTypeEnum = pgEnum('message_type', ['text', 'image', 'system']);
export const eventStatusEnum = pgEnum('event_status', [
  'draft',
  'pending',
  'approved',
  'rejected',
  'live',
  'completed',
]);
export const eventPlacementEnum = pgEnum('event_placement', ['standard', 'spotlight', 'hero']);
export const eventBookingStatusEnum = pgEnum('event_booking_status', [
  'pending',
  'confirmed',
  'cancelled',
]);

// ─────────────────────────────────────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  phone: text('phone').unique(),
  // Required by Better Auth's phoneNumber plugin
  phoneNumber: text('phone_number').unique(),
  phoneNumberVerified: boolean('phone_number_verified').default(false),
  fullName: text('full_name').notNull().default(''),
  email: text('email').unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  city: text('city'),
  avatarUrl: text('avatar_url'),
  role: userRoleEnum('role').default('user').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─────────────────────────────────────────────────────────────────────────────
// BETTER AUTH TABLES
// ─────────────────────────────────────────────────────────────────────────────

export const sessions = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
});

export const accounts = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const verifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR PROFILES
// ─────────────────────────────────────────────────────────────────────────────

export const vendorProfiles = pgTable(
  'vendor_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .unique()
      .notNull(),
    businessName: text('business_name').notNull(),
    slug: text('slug').unique().notNull(),
    category: text('category').array().notNull().default([]),
    cities: text('cities').array().notNull().default([]),
    description: text('description'),
    trustTier: trustTierEnum('trust_tier').default('new').notNull(),
    verificationStatus: verificationStatusEnum('verification_status')
      .default('pending')
      .notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    featuredRank: integer('featured_rank'),
    contactPhone: text('contact_phone'),
    contactEmail: text('contact_email'),
    whatsappNumber: text('whatsapp_number'),
    socialLinks: jsonb('social_links').default({}),
    galleryImages: text('gallery_images').array().default([]),
    coverImage: text('cover_image'),
    minPrice: integer('min_price').default(0).notNull(),
    maxPrice: integer('max_price'),
    metadata: jsonb('metadata').default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('vendor_slug_idx').on(table.slug),
    index('vendor_featured_idx').on(table.isFeatured, table.featuredRank),
    // Note: GIN indexes on arrays and partial indexes are handled via db:push or raw migration
    index('vendor_status_idx').on(table.verificationStatus),
    index('vendor_discovery_idx').on(table.trustTier, table.minPrice),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR SERVICES
// ─────────────────────────────────────────────────────────────────────────────

export const vendorServices = pgTable('vendor_services', {
  id: uuid('id').defaultRandom().primaryKey(),
  vendorId: uuid('vendor_id')
    .references(() => vendorProfiles.id, { onDelete: 'cascade' })
    .notNull(),
  serviceName: text('service_name').notNull(),
  description: text('description'),
  category: text('category').notNull().default(''),
  city: text('city').notNull().default(''),
  basePrice: integer('base_price').notNull(),
  pricePerGuest: integer('price_per_guest'),
  imageUrl: text('image_url'),
  guestSlabs: jsonb('guest_slabs'),
  inclusions: text('inclusions').array().default([]),
  exclusions: text('exclusions').array().default([]),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR AVAILABILITY
// ─────────────────────────────────────────────────────────────────────────────

export const vendorAvailability = pgTable(
  'vendor_availability',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    vendorId: uuid('vendor_id')
      .references(() => vendorProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    date: date('date').notNull(),
    status: availabilityStatusEnum('status').notNull().default('available'),
    bookingId: uuid('booking_id'), // FK added after bookings table in SQL; managed at app level here
  },
  (table) => [
    uniqueIndex('vendor_date_unique').on(table.vendorId, table.date),
    index('vendor_availability_idx').on(table.vendorId, table.date),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// PACKAGES
// ─────────────────────────────────────────────────────────────────────────────

export const packages = pgTable('packages', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  celebrationType: celebrationTypeEnum('celebration_type').notNull(),
  tier: packageTierEnum('tier').notNull(),
  guestRangeMin: integer('guest_range_min').notNull().default(0),
  guestRangeMax: integer('guest_range_max').notNull().default(9999),
  basePrice: integer('base_price').notNull(),
  description: text('description'),
  shortDescription: text('short_description'),
  coverImage: text('cover_image'),
  services: jsonb('services').notNull().default([]),
  isActive: boolean('is_active').default(true).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ─────────────────────────────────────────────────────────────────────────────
// BOOKINGS
// ─────────────────────────────────────────────────────────────────────────────

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'restrict' })
      .notNull(),
    packageId: uuid('package_id').references(() => packages.id, { onDelete: 'set null' }),
    eventType: text('event_type').notNull(),
    eventDate: date('event_date').notNull(),
    city: text('city').notNull(),
    guestCount: integer('guest_count').notNull(),
    status: bookingStatusEnum('status').default('draft').notNull(),
    totalAmount: integer('total_amount').notNull(),
    tokenAmount: integer('token_amount').notNull(),
    tokenPercentage: integer('token_percentage').default(15).notNull(),
    specialRequests: text('special_requests'),
    metadata: jsonb('metadata').default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('booking_user_status_idx').on(table.userId, table.status),
    index('booking_event_date_idx').on(table.eventDate),
    index('booking_created_idx').on(table.createdAt),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// BOOKING VENDORS (junction)
// ─────────────────────────────────────────────────────────────────────────────

export const bookingVendors = pgTable(
  'booking_vendors',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bookingId: uuid('booking_id')
      .references(() => bookings.id, { onDelete: 'cascade' })
      .notNull(),
    vendorId: uuid('vendor_id')
      .references(() => vendorProfiles.id, { onDelete: 'restrict' })
      .notNull(),
    serviceCategory: text('service_category').notNull(),
    price: integer('price').notNull(),
    status: vendorBookingStatusEnum('status').default('pending').notNull(),
    vendorNotes: text('vendor_notes'),
  },
  (table) => [
    uniqueIndex('booking_vendor_unique').on(table.bookingId, table.vendorId),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────────────────────────────────────

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bookingId: uuid('booking_id')
      .references(() => bookings.id, { onDelete: 'restrict' })
      .notNull(),
    amount: integer('amount').notNull(),
    type: paymentTypeEnum('type').notNull(),
    status: paymentStatusEnum('status').default('pending').notNull(),
    gateway: text('gateway').default('razorpay').notNull(),
    gatewayPaymentId: text('gateway_payment_id'),
    gatewayOrderId: text('gateway_order_id'),
    gatewaySignature: text('gateway_signature'),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    metadata: jsonb('metadata').default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('payments_booking_idx').on(table.bookingId),
    index('payments_gateway_order_idx').on(table.gatewayOrderId),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// EVENTS ENGINE
// ─────────────────────────────────────────────────────────────────────────────

export const events = pgTable(
  'events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    vendorId: uuid('vendor_id')
      .references(() => vendorProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    description: text('description'),
    category: text('category').notNull(),
    venue: text('venue').notNull(),
    city: text('city').notNull(),
    date: date('date').notNull(),
    time: text('time').notNull(),
    coverImage: text('cover_image'),
    status: eventStatusEnum('status').default('draft').notNull(),
    placement: eventPlacementEnum('placement').default('standard').notNull(),
    isFree: boolean('is_free').default(false).notNull(),
    views: integer('views').default(0).notNull(),
    clicks: integer('clicks').default(0).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('events_vendor_idx').on(table.vendorId),
    index('events_status_placement_idx').on(table.status, table.placement),
    index('events_city_date_idx').on(table.city, table.date),
  ]
);

export const eventTicketTiers = pgTable('event_ticket_tiers', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventId: uuid('event_id')
    .references(() => events.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  price: integer('price').notNull().default(0),
  capacity: integer('capacity').notNull().default(0),
  soldCount: integer('sold_count').notNull().default(0),
  description: text('description'),
});

export const eventBookings = pgTable(
  'event_bookings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    eventId: uuid('event_id')
      .references(() => events.id, { onDelete: 'cascade' })
      .notNull(),
    ticketTierId: uuid('ticket_tier_id')
      .references(() => eventTicketTiers.id, { onDelete: 'restrict' })
      .notNull(),
    quantity: integer('quantity').notNull().default(1),
    totalAmount: integer('total_amount').notNull().default(0),
    status: eventBookingStatusEnum('status').default('pending').notNull(),
    paymentId: text('payment_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('event_bookings_user_idx').on(table.userId),
    index('event_bookings_event_idx').on(table.eventId),
  ]
);

// ─────────────────────────────────────────────────────────────────────────────
// CONVERSATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const conversations = pgTable(
  'conversations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    customerUserId: uuid('customer_user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    vendorProfileId: uuid('vendor_profile_id')
      .references(() => vendorProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('conversations_user_vendor_idx').on(table.customerUserId, table.vendorProfileId),
    index('conversations_customer_idx').on(table.customerUserId),
    index('conversations_vendor_idx').on(table.vendorProfileId),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// MESSAGES
// ─────────────────────────────────────────────────────────────────────────────

export const messages = pgTable(
  'messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    conversationId: uuid('conversation_id')
      .references(() => conversations.id, { onDelete: 'cascade' })
      .notNull(),
    senderId: uuid('sender_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    content: text('content').notNull(),
    messageType: messageTypeEnum('message_type').default('text').notNull(),
    isRead: boolean('is_read').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('messages_conversation_idx').on(table.conversationId, table.createdAt),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// REVIEWS
// ─────────────────────────────────────────────────────────────────────────────

export const reviews = pgTable(
  'reviews',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bookingId: uuid('booking_id')
      .references(() => bookings.id, { onDelete: 'cascade' })
      .notNull(),
    vendorId: uuid('vendor_id')
      .references(() => vendorProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    rating: integer('rating').notNull(),
    title: text('title'),
    comment: text('comment').notNull(),
    vendorResponse: text('vendor_response'),
    isVerified: boolean('is_verified').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('review_booking_vendor_unique').on(table.bookingId, table.vendorId),
    index('reviews_vendor_idx').on(table.vendorId),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// FAVORITES
// ─────────────────────────────────────────────────────────────────────────────

export const favorites = pgTable(
  'favorites',
  {
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    vendorId: uuid('vendor_id')
      .references(() => vendorProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.vendorId] }),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// RELATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ one, many }) => ({
  vendorProfile: one(vendorProfiles, {
    fields: [users.id],
    references: [vendorProfiles.userId],
  }),
  bookings: many(bookings),
  favorites: many(favorites),
  reviews: many(reviews),
  sentMessages: many(messages),
  conversations: many(conversations),
}));

export const vendorProfilesRelations = relations(vendorProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [vendorProfiles.userId],
    references: [users.id],
  }),
  services: many(vendorServices),
  availability: many(vendorAvailability),
  bookingVendors: many(bookingVendors),
  reviews: many(reviews),
  favoritedBy: many(favorites),
  conversations: many(conversations),
  events: many(events),
}));

export const vendorServicesRelations = relations(vendorServices, ({ one }) => ({
  vendor: one(vendorProfiles, {
    fields: [vendorServices.vendorId],
    references: [vendorProfiles.id],
  }),
}));

export const vendorAvailabilityRelations = relations(vendorAvailability, ({ one }) => ({
  vendor: one(vendorProfiles, {
    fields: [vendorAvailability.vendorId],
    references: [vendorProfiles.id],
  }),
}));

export const packagesRelations = relations(packages, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  user: one(users, { fields: [bookings.userId], references: [users.id] }),
  package: one(packages, { fields: [bookings.packageId], references: [packages.id] }),
  vendors: many(bookingVendors),
  payments: many(payments),
  reviews: many(reviews),
}));

export const bookingVendorsRelations = relations(bookingVendors, ({ one }) => ({
  booking: one(bookings, {
    fields: [bookingVendors.bookingId],
    references: [bookings.id],
  }),
  vendor: one(vendorProfiles, {
    fields: [bookingVendors.vendorId],
    references: [vendorProfiles.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  booking: one(bookings, {
    fields: [payments.bookingId],
    references: [bookings.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  customer: one(users, {
    fields: [conversations.customerUserId],
    references: [users.id],
  }),
  vendorProfile: one(vendorProfiles, {
    fields: [conversations.vendorProfileId],
    references: [vendorProfiles.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  booking: one(bookings, {
    fields: [reviews.bookingId],
    references: [bookings.id],
  }),
  vendor: one(vendorProfiles, {
    fields: [reviews.vendorId],
    references: [vendorProfiles.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
  vendor: one(vendorProfiles, {
    fields: [favorites.vendorId],
    references: [vendorProfiles.id],
  }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  vendor: one(vendorProfiles, {
    fields: [events.vendorId],
    references: [vendorProfiles.id],
  }),
  ticketTiers: many(eventTicketTiers),
  bookings: many(eventBookings),
}));

export const eventTicketTiersRelations = relations(eventTicketTiers, ({ one, many }) => ({
  event: one(events, {
    fields: [eventTicketTiers.eventId],
    references: [events.id],
  }),
  bookings: many(eventBookings),
}));

export const eventBookingsRelations = relations(eventBookings, ({ one }) => ({
  user: one(users, {
    fields: [eventBookings.userId],
    references: [users.id],
  }),
  event: one(events, {
    fields: [eventBookings.eventId],
    references: [events.id],
  }),
  ticketTier: one(eventTicketTiers, {
    fields: [eventBookings.ticketTierId],
    references: [eventTicketTiers.id],
  }),
}));

// ─────────────────────────────────────────────────────────────────────────────
// TYPE EXPORTS (inferred from schema)
// ─────────────────────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type VendorProfile = typeof vendorProfiles.$inferSelect;
export type NewVendorProfile = typeof vendorProfiles.$inferInsert;
export type VendorService = typeof vendorServices.$inferSelect;
export type Package = typeof packages.$inferSelect;
export type NewPackage = typeof packages.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type BookingVendor = typeof bookingVendors.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Favorite = typeof favorites.$inferSelect;
export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type EventTicketTier = typeof eventTicketTiers.$inferSelect;
export type NewEventTicketTier = typeof eventTicketTiers.$inferInsert;
export type EventBooking = typeof eventBookings.$inferSelect;
export type NewEventBooking = typeof eventBookings.$inferInsert;
