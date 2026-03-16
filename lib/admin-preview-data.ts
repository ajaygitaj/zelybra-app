/**
 * Mock data for admin portal dev preview (ADMIN_DEV_PREVIEW=true).
 * Not used in production.
 */

export const PREVIEW_ANALYTICS = {
  totalBookings: 128,
  activeBookings: 42,
  completedBookings: 71,
  gmv: 8450000,
  totalVendors: 56,
  pendingVendors: 7,
  approvedVendors: 44,
  totalUsers: 312,
  conversionFunnel: {
    draft: 128,
    vendor_selection: 94,
    pending_payment: 67,
    token_paid: 53,
    confirmed: 48,
    completed: 71,
  },
  recentBookings: [
    { id: '1', eventType: 'wedding', eventDate: '2026-04-15', city: 'Mumbai', status: 'confirmed', totalAmount: 450000, createdAt: '2026-03-10T08:00:00Z', userName: 'Priya Sharma', userEmail: 'priya@example.com' },
    { id: '2', eventType: 'birthday', eventDate: '2026-03-22', city: 'Delhi', status: 'token_paid', totalAmount: 85000, createdAt: '2026-03-09T14:30:00Z', userName: 'Rahul Verma', userEmail: 'rahul@example.com' },
    { id: '3', eventType: 'anniversary', eventDate: '2026-03-28', city: 'Bangalore', status: 'vendor_selection', totalAmount: 120000, createdAt: '2026-03-08T11:00:00Z', userName: 'Ananya Singh', userEmail: 'ananya@example.com' },
    { id: '4', eventType: 'engagement', eventDate: '2026-04-02', city: 'Hyderabad', status: 'pending_payment', totalAmount: 200000, createdAt: '2026-03-07T09:15:00Z', userName: 'Karan Mehta', userEmail: 'karan@example.com' },
    { id: '5', eventType: 'baby_shower', eventDate: '2026-03-30', city: 'Pune', status: 'completed', totalAmount: 45000, createdAt: '2026-03-06T16:45:00Z', userName: 'Neha Gupta', userEmail: 'neha@example.com' },
  ],
  monthlyGmv: [
    { month: 'Apr 2025', gmv: 320000 },
    { month: 'May 2025', gmv: 480000 },
    { month: 'Jun 2025', gmv: 410000 },
    { month: 'Jul 2025', gmv: 560000 },
    { month: 'Aug 2025', gmv: 620000 },
    { month: 'Sep 2025', gmv: 780000 },
    { month: 'Oct 2025', gmv: 920000 },
    { month: 'Nov 2025', gmv: 1100000 },
    { month: 'Dec 2025', gmv: 1350000 },
    { month: 'Jan 2026', gmv: 680000 },
    { month: 'Feb 2026', gmv: 750000 },
    { month: 'Mar 2026', gmv: 480000 },
  ],
};

export const PREVIEW_VENDORS = {
  vendors: [
    { id: '1', businessName: 'Royal Celebrations', slug: 'royal-celebrations', category: ['Decoration'], cities: ['Mumbai'], trustTier: 'curated', verificationStatus: 'approved', isFeatured: true, featuredRank: 1, minPrice: 80000, maxPrice: 300000, coverImage: null, createdAt: '2026-01-15T10:00:00Z', user: { fullName: 'Ravi Kumar', email: 'ravi@royal.com', phone: '+919876543210' } },
    { id: '2', businessName: 'Shutter Stories', slug: 'shutter-stories', category: ['Photography'], cities: ['Delhi', 'Noida'], trustTier: 'verified', verificationStatus: 'approved', isFeatured: true, featuredRank: 2, minPrice: 50000, maxPrice: 200000, coverImage: null, createdAt: '2026-01-20T10:00:00Z', user: { fullName: 'Amit Patel', email: 'amit@shutter.com', phone: '+919876543211' } },
    { id: '3', businessName: 'Flavour Feast Catering', slug: 'flavour-feast', category: ['Catering'], cities: ['Bangalore'], trustTier: 'new', verificationStatus: 'pending', isFeatured: false, featuredRank: null, minPrice: 30000, maxPrice: null, coverImage: null, createdAt: '2026-03-01T10:00:00Z', user: { fullName: 'Sunita Rao', email: 'sunita@flavour.com', phone: '+919876543212' } },
    { id: '4', businessName: 'Melody Makers Band', slug: 'melody-makers', category: ['Music & Entertainment'], cities: ['Mumbai', 'Pune'], trustTier: 'new', verificationStatus: 'pending', isFeatured: false, featuredRank: null, minPrice: 25000, maxPrice: 80000, coverImage: null, createdAt: '2026-03-05T10:00:00Z', user: { fullName: 'Arjun Nair', email: 'arjun@melody.com', phone: '+919876543213' } },
    { id: '5', businessName: 'Bliss Makeup Studio', slug: 'bliss-makeup', category: ['Makeup & Beauty'], cities: ['Hyderabad'], trustTier: 'verified', verificationStatus: 'under_review', isFeatured: false, featuredRank: null, minPrice: 15000, maxPrice: 50000, coverImage: null, createdAt: '2026-02-20T10:00:00Z', user: { fullName: 'Divya Menon', email: 'divya@bliss.com', phone: '+919876543214' } },
    { id: '6', businessName: 'Golden Tent House', slug: 'golden-tent', category: ['Venue & Decoration'], cities: ['Jaipur'], trustTier: 'new', verificationStatus: 'rejected', isFeatured: false, featuredRank: null, minPrice: 10000, maxPrice: 40000, coverImage: null, createdAt: '2026-02-10T10:00:00Z', user: { fullName: 'Manoj Sharma', email: 'manoj@golden.com', phone: '+919876543215' } },
  ],
  pagination: { total: 6, page: 1, limit: 20, pages: 1 },
};

export const PREVIEW_PACKAGES = {
  packages: [
    { id: '1', name: 'Essential Wedding Package', slug: 'essential-wedding', celebrationType: 'wedding', tier: 'essential', basePrice: 150000, guestRangeMin: 50, guestRangeMax: 150, description: 'Perfect starter wedding package', shortDescription: 'For intimate weddings', isActive: true, sortOrder: 1, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
    { id: '2', name: 'Premium Wedding Package', slug: 'premium-wedding', celebrationType: 'wedding', tier: 'premium', basePrice: 350000, guestRangeMin: 100, guestRangeMax: 300, description: 'Full-service premium wedding experience', shortDescription: 'Our most popular choice', isActive: true, sortOrder: 2, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
    { id: '3', name: 'Grand Wedding Package', slug: 'grand-wedding', celebrationType: 'wedding', tier: 'grand', basePrice: 700000, guestRangeMin: 200, guestRangeMax: 9999, description: 'The ultimate grand wedding', shortDescription: 'No compromises', isActive: true, sortOrder: 3, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
    { id: '4', name: 'Birthday Bash Package', slug: 'birthday-bash', celebrationType: 'birthday', tier: 'essential', basePrice: 40000, guestRangeMin: 20, guestRangeMax: 80, description: 'Fun birthday celebration package', shortDescription: 'Celebrate in style', isActive: true, sortOrder: 4, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
    { id: '5', name: 'Anniversary Special', slug: 'anniversary-special', celebrationType: 'anniversary', tier: 'premium', basePrice: 80000, guestRangeMin: 10, guestRangeMax: 50, description: 'Romantic anniversary package', shortDescription: 'Rekindle the love', isActive: false, sortOrder: 5, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  ],
};

const makeBooking = (id: string, eventType: string, eventDate: string, city: string, guestCount: number, status: string, totalAmount: number, tokenAmount: number, createdAt: string, fullName: string, email: string, phone = '+919876540000') => ({
  id, eventType, eventDate, city, guestCount, status, totalAmount, tokenAmount, specialRequests: null, createdAt, updatedAt: createdAt, packageId: null,
  user: { id: `u-${id}`, fullName, email, phone },
  vendors: [], payments: [],
});

export const PREVIEW_BOOKINGS = {
  bookings: [
    makeBooking('b1', 'wedding', '2026-04-15', 'Mumbai', 200, 'confirmed', 450000, 67500, '2026-03-10T08:00:00Z', 'Priya Sharma', 'priya@example.com'),
    makeBooking('b2', 'birthday', '2026-03-22', 'Delhi', 50, 'token_paid', 85000, 12750, '2026-03-09T14:30:00Z', 'Rahul Verma', 'rahul@example.com'),
    makeBooking('b3', 'anniversary', '2026-03-28', 'Bangalore', 30, 'vendor_selection', 120000, 18000, '2026-03-08T11:00:00Z', 'Ananya Singh', 'ananya@example.com'),
    makeBooking('b4', 'engagement', '2026-04-02', 'Hyderabad', 80, 'pending_payment', 200000, 30000, '2026-03-07T09:15:00Z', 'Karan Mehta', 'karan@example.com'),
    makeBooking('b5', 'baby_shower', '2026-03-30', 'Pune', 25, 'completed', 45000, 6750, '2026-03-06T16:45:00Z', 'Neha Gupta', 'neha@example.com'),
    makeBooking('b6', 'wedding', '2026-05-10', 'Jaipur', 350, 'draft', 650000, 97500, '2026-03-05T12:00:00Z', 'Vikram Joshi', 'vikram@example.com'),
    makeBooking('b7', 'corporate_farewell', '2026-03-20', 'Mumbai', 100, 'disputed', 180000, 27000, '2026-03-01T10:00:00Z', 'Meera Pillai', 'meera@example.com'),
  ],
  pagination: { total: 7, page: 1, limit: 20, pages: 1 },
};

export const PREVIEW_FEATURED = {
  vendors: [
    { id: '1', businessName: 'Royal Celebrations', category: ['Decoration'], cities: ['Mumbai'], isFeatured: true, featuredRank: 1, trustTier: 'curated', verificationStatus: 'approved', coverImage: null, user: { fullName: 'Ravi Kumar', email: 'ravi@royal.com' } },
    { id: '2', businessName: 'Shutter Stories', category: ['Photography'], cities: ['Delhi'], isFeatured: true, featuredRank: 2, trustTier: 'verified', verificationStatus: 'approved', coverImage: null, user: { fullName: 'Amit Patel', email: 'amit@shutter.com' } },
    { id: '7', businessName: 'Dream Decors', category: ['Decoration', 'Venue'], cities: ['Bangalore', 'Chennai'], isFeatured: true, featuredRank: 3, trustTier: 'curated', verificationStatus: 'approved', coverImage: null, user: { fullName: 'Sunita Rao', email: 'sunita@dream.com' } },
    { id: '8', businessName: 'Gourmet Celebrations', category: ['Catering'], cities: ['Hyderabad'], isFeatured: true, featuredRank: 4, trustTier: 'verified', verificationStatus: 'approved', coverImage: null, user: { fullName: 'Arjun Nair', email: 'arjun@gourmet.com' } },
  ],
};

export const PREVIEW_USERS = {
  users: [
    { id: 'u1', fullName: 'Priya Sharma', email: 'priya@example.com', phone: '+919876543210', role: 'user', createdAt: '2026-01-15T10:00:00Z', bookingCount: 3 },
    { id: 'u2', fullName: 'Rahul Verma', email: 'rahul@example.com', phone: '+919876543211', role: 'user', createdAt: '2026-01-20T10:00:00Z', bookingCount: 1 },
    { id: 'u3', fullName: 'Ravi Kumar', email: 'ravi@royal.com', phone: '+919876543212', role: 'vendor', createdAt: '2026-01-15T10:00:00Z', bookingCount: 0 },
    { id: 'u4', fullName: 'Amit Patel', email: 'amit@shutter.com', phone: '+919876543213', role: 'vendor', createdAt: '2026-01-20T10:00:00Z', bookingCount: 0 },
    { id: 'u5', fullName: 'Admin User', email: 'admin@zelybra.com', phone: '+919876543214', role: 'admin', createdAt: '2026-01-01T10:00:00Z', bookingCount: 0 },
    { id: 'u6', fullName: 'Ananya Singh', email: 'ananya@example.com', phone: '+919876543215', role: 'user', createdAt: '2026-02-05T10:00:00Z', bookingCount: 2 },
    { id: 'u7', fullName: 'Karan Mehta', email: 'karan@example.com', phone: '+919876543216', role: 'user', createdAt: '2026-02-10T10:00:00Z', bookingCount: 1 },
  ],
  pagination: { total: 7, page: 1, limit: 20, pages: 1 },
};
