
import { ServiceCategory, City, Vendor, RealWedding, PlatformFeature, PlanningTask, FeaturedExperience, CelebrationType, Package, VendorVerificationStatus, GuestRange } from './types';

export const PRIMARY_COLOR = '#E72E77';

// ============================================
// CELEBRATION TYPES - Main Event Categories
// ============================================
export const CELEBRATION_TYPES = [
  { type: CelebrationType.Birthday, label: 'Birthday Party', icon: '🎂', image: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=800&q=80' },
  { type: CelebrationType.Wedding, label: 'Wedding Celebration', icon: '💒', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80' },
  { type: CelebrationType.Anniversary, label: 'Anniversary', icon: '💝', image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80' },
  { type: CelebrationType.BabyShower, label: 'Baby Shower', icon: '👶', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80' },
  { type: CelebrationType.Graduation, label: 'Graduation Party', icon: '🎓', image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80' },
  { type: CelebrationType.Engagement, label: 'Engagement Ceremony', icon: '💍', image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=800&q=80' },
  { type: CelebrationType.Housewarming, label: 'Housewarming', icon: '🏠', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80' },
  { type: CelebrationType.CorporateFarewell, label: 'Corporate Farewell', icon: '🎊', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80' }
];

// ============================================
// GUEST RANGES
// ============================================
export const GUEST_RANGES: { value: GuestRange; label: string; icon: string }[] = [
  { value: '< 50', label: 'Intimate (< 50)', icon: '👥' },
  { value: '50-100', label: 'Small (50-100)', icon: '👨‍👩‍👧‍👦' },
  { value: '100-200', label: 'Medium (100-200)', icon: '🎉' },
  { value: '200-300', label: 'Large (200-300)', icon: '🎊' },
  { value: '300+', label: 'Grand (300+)', icon: '🏟️' }
];

// ============================================
// BUDGET RANGES
// ============================================
export const BUDGET_RANGES = [
  { value: '₹10K-25K', label: '₹10K - ₹25K', min: 10000, max: 25000 },
  { value: '₹25K-50K', label: '₹25K - ₹50K', min: 25000, max: 50000 },
  { value: '₹50K-1L', label: '₹50K - ₹1L', min: 50000, max: 100000 },
  { value: '₹1L-3L', label: '₹1L - ₹3L', min: 100000, max: 300000 },
  { value: '₹3L+', label: '₹3L+', min: 300000, max: 10000000 }
];

// ============================================
// SERVICE CATEGORIES
// ============================================
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { value: "Venues", image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80" },
  { value: "Photographers", image: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80" },
  { value: "Makeup Artists", image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80" },
  { value: "Event Planners", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80" },
  { value: "Decorators", image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80" },
  { value: "Catering", image: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80" },
  { value: "Entertainment", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80" },
  { value: "Cakes & Desserts", image: "https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=800&q=80" }
];

// ============================================
// CITIES
// ============================================
export const CITY_CATEGORIES = {
  metros: ["Delhi NCR", "Mumbai", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad"],
  heritage: ["Jaipur", "Udaipur", "Jodhpur", "Jaisalmer", "Agra", "Khajuraho"],
  beach: ["Goa", "Alibaug", "Kerala", "Puducherry", "Mahabalipuram", "Andaman"],
  hills: ["Shimla", "Mussoorie", "Manali", "Dehradun", "Rishikesh", "Gulmarg"],
  international: ["Dubai", "Thailand", "Bali", "Italy", "Greece", "Singapore"]
};

export const TOP_CITIES: City[] = Object.values(CITY_CATEGORIES).flat().map(city => ({ value: city }));

// ============================================
// MOCK PACKAGES
// ============================================
export const MOCK_PACKAGES: Package[] = [
  // Birthday Packages
  {
    id: 'pkg-bday-1',
    name: 'Essential Birthday',
    celebrationType: CelebrationType.Birthday,
    description: 'Perfect for intimate birthday celebrations with all the essentials.',
    includedServices: [
      { id: 's1', name: 'Venue (4 hours)', category: 'Venues', included: true, price: 15000 },
      { id: 's2', name: 'Basic Decoration', category: 'Decorators', included: true, price: 8000 },
      { id: 's3', name: 'Birthday Cake', category: 'Cakes & Desserts', included: true, price: 3000 }
    ],
    guestSuitability: ['< 50', '50-100'],
    priceRange: { min: 25000, max: 40000 },
    image: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=800&q=80',
    isPopular: true
  },
  {
    id: 'pkg-bday-2',
    name: 'Premium Birthday Bash',
    celebrationType: CelebrationType.Birthday,
    description: 'A complete birthday experience with photography, catering, and entertainment.',
    includedServices: [
      { id: 's1', name: 'Premium Venue (6 hours)', category: 'Venues', included: true, price: 35000 },
      { id: 's2', name: 'Theme Decoration', category: 'Decorators', included: true, price: 20000 },
      { id: 's3', name: 'Designer Cake', category: 'Cakes & Desserts', included: true, price: 8000 },
      { id: 's4', name: 'Photography (4 hours)', category: 'Photographers', included: true, price: 15000 },
      { id: 's5', name: 'Catering (50 pax)', category: 'Catering', included: true, price: 25000 }
    ],
    guestSuitability: ['50-100', '100-200'],
    priceRange: { min: 80000, max: 150000 },
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
    isPopular: true
  },
  {
    id: 'pkg-bday-3',
    name: 'Grand Birthday Celebration',
    celebrationType: CelebrationType.Birthday,
    description: 'Luxury birthday party with full venue, entertainment, and gourmet catering.',
    includedServices: [
      { id: 's1', name: 'Luxury Venue (8 hours)', category: 'Venues', included: true, price: 75000 },
      { id: 's2', name: 'Premium Theme Decor', category: 'Decorators', included: true, price: 40000 },
      { id: 's3', name: 'Multi-tier Cake', category: 'Cakes & Desserts', included: true, price: 15000 },
      { id: 's4', name: 'Photography + Video', category: 'Photographers', included: true, price: 35000 },
      { id: 's5', name: 'Gourmet Catering (100 pax)', category: 'Catering', included: true, price: 60000 },
      { id: 's6', name: 'DJ & Entertainment', category: 'Entertainment', included: true, price: 25000 }
    ],
    guestSuitability: ['100-200', '200-300', '300+'],
    priceRange: { min: 200000, max: 350000 },
    image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b19f?auto=format&fit=crop&w=800&q=80'
  },
  // Wedding Packages
  {
    id: 'pkg-wedding-1',
    name: 'Intimate Wedding',
    celebrationType: CelebrationType.Wedding,
    description: 'Beautiful intimate wedding for close family and friends.',
    includedServices: [
      { id: 's1', name: 'Boutique Venue (Full Day)', category: 'Venues', included: true, price: 100000 },
      { id: 's2', name: 'Elegant Decor', category: 'Decorators', included: true, price: 50000 },
      { id: 's3', name: 'Catering (50 pax)', category: 'Catering', included: true, price: 40000 },
      { id: 's4', name: 'Photography', category: 'Photographers', included: true, price: 45000 }
    ],
    guestSuitability: ['< 50', '50-100'],
    priceRange: { min: 200000, max: 350000 },
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
    isPopular: true
  },
  {
    id: 'pkg-wedding-2',
    name: 'Classic Wedding',
    celebrationType: CelebrationType.Wedding,
    description: 'Traditional wedding package with venue, decor, and catering.',
    includedServices: [
      { id: 's1', name: 'Banquet Hall (Full Day)', category: 'Venues', included: true, price: 200000 },
      { id: 's2', name: 'Wedding Decoration', category: 'Decorators', included: true, price: 100000 },
      { id: 's3', name: 'Catering (Full)', category: 'Catering', included: true, price: 150000 },
      { id: 's4', name: 'Photography & Video', category: 'Photographers', included: true, price: 80000 }
    ],
    guestSuitability: ['100-200', '200-300', '300+'],
    priceRange: { min: 500000, max: 800000 },
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80'
  },
  // Anniversary Packages
  {
    id: 'pkg-anni-1',
    name: 'Romantic Anniversary',
    celebrationType: CelebrationType.Anniversary,
    description: 'Intimate celebration for the special couple.',
    includedServices: [
      { id: 's1', name: 'Private Dining Room', category: 'Venues', included: true, price: 20000 },
      { id: 's2', name: 'Floral Setup', category: 'Decorators', included: true, price: 10000 },
      { id: 's3', name: 'Anniversary Cake', category: 'Cakes & Desserts', included: true, price: 5000 },
      { id: 's4', name: 'Couple Photography', category: 'Photographers', included: true, price: 15000 }
    ],
    guestSuitability: ['< 50'],
    priceRange: { min: 40000, max: 75000 },
    image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80',
    isPopular: true
  },
  {
    id: 'pkg-anni-2',
    name: 'Silver Anniversary Gala',
    celebrationType: CelebrationType.Anniversary,
    description: 'Grand celebration with family and friends.',
    includedServices: [
      { id: 's1', name: 'Party Hall (6 hours)', category: 'Venues', included: true, price: 50000 },
      { id: 's2', name: 'Themed Decoration', category: 'Decorators', included: true, price: 30000 },
      { id: 's3', name: 'Catering (75 pax)', category: 'Catering', included: true, price: 45000 },
      { id: 's4', name: 'Photography & Video', category: 'Photographers', included: true, price: 35000 }
    ],
    guestSuitability: ['50-100', '100-200'],
    priceRange: { min: 150000, max: 250000 },
    image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=800&q=80'
  },
  // Baby Shower Packages
  {
    id: 'pkg-baby-1',
    name: 'Sweet Baby Shower',
    celebrationType: CelebrationType.BabyShower,
    description: 'Adorable baby shower with games and treats.',
    includedServices: [
      { id: 's1', name: 'Party Room (4 hours)', category: 'Venues', included: true, price: 15000 },
      { id: 's2', name: 'Baby Theme Decor', category: 'Decorators', included: true, price: 12000 },
      { id: 's3', name: 'Custom Cake', category: 'Cakes & Desserts', included: true, price: 4000 },
      { id: 's4', name: 'Light Catering', category: 'Catering', included: true, price: 15000 }
    ],
    guestSuitability: ['< 50', '50-100'],
    priceRange: { min: 40000, max: 65000 },
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    isPopular: true
  },
  {
    id: 'pkg-baby-2',
    name: 'Grand Baby Shower',
    celebrationType: CelebrationType.BabyShower,
    description: 'Elaborate celebration with all the bells and whistles.',
    includedServices: [
      { id: 's1', name: 'Venue (6 hours)', category: 'Venues', included: true, price: 30000 },
      { id: 's2', name: 'Premium Decor', category: 'Decorators', included: true, price: 25000 },
      { id: 's3', name: 'Designer Cake', category: 'Cakes & Desserts', included: true, price: 8000 },
      { id: 's4', name: 'Full Catering', category: 'Catering', included: true, price: 35000 },
      { id: 's5', name: 'Photography', category: 'Photographers', included: true, price: 20000 }
    ],
    guestSuitability: ['50-100', '100-200'],
    priceRange: { min: 100000, max: 160000 },
    image: 'https://images.unsplash.com/photo-1519689373023-dd07c7988603?auto=format&fit=crop&w=800&q=80'
  }
];

// ============================================
// MOCK VENDORS (Updated with verification)
// ============================================
export const MOCK_VENDORS: Vendor[] = [
  // ======== VENUES ========
  {
    id: 'v1',
    name: 'The Grand Emerald',
    category: 'Venues',
    city: 'Mumbai',
    rating: 4.8,
    reviewsCount: 156,
    completedBookings: 89,
    price: '₹1,500 - ₹2,500 per plate',
    capacity: '300 - 1500 Guests',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 94,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'The Grand Emerald is Mumbai\'s premier luxury banquet destination. With over 20,000 sq. ft. of exquisitely designed space.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary, CelebrationType.CorporateFarewell],
    pricingSlabs: [
      { label: 'Weekday Classic', price: '₹1,500/plate', includes: ['Basic Decor', '3 Main Course', 'AC Hall'] },
      { label: 'Weekend Royal', price: '₹2,500/plate', includes: ['Premium Decor', '7 Main Course', 'Valet Parking'] }
    ],
    whatsIncluded: ['AC Hall for 6 hours', 'Basic Floral Setup', 'Electricity Backup'],
    whatsExcluded: ['Alcohol License', 'External Decorators Fee'],
    gallery: ['https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'],
    isFeatured: true,
    featuredRank: 1
  },
  {
    id: 'v-venue-2',
    name: 'Radisson Blu Banquet',
    category: 'Venues',
    city: 'Delhi NCR',
    rating: 4.7,
    reviewsCount: 234,
    completedBookings: 178,
    price: '₹2,000 - ₹3,500 per plate',
    capacity: '200 - 800 Guests',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 92,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Premium 5-star venue with world-class amenities and impeccable service.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Anniversary, CelebrationType.CorporateFarewell]
  },
  {
    id: 'v-venue-3',
    name: 'Leela Palace Gardens',
    category: 'Venues',
    city: 'Bangalore',
    rating: 4.9,
    reviewsCount: 189,
    completedBookings: 145,
    price: '₹3,000 - ₹5,000 per plate',
    capacity: '100 - 600 Guests',
    image: 'https://images.unsplash.com/photo-1505944270255-72b8c68c6a70?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 96,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Exquisite gardens and ballrooms for the most memorable celebrations.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary]
  },
  {
    id: 'v-venue-4',
    name: 'Taj Falaknuma Palace',
    category: 'Venues',
    city: 'Hyderabad',
    rating: 4.9,
    reviewsCount: 312,
    completedBookings: 89,
    price: '₹5,000 - ₹10,000 per plate',
    capacity: '50 - 500 Guests',
    image: 'https://images.unsplash.com/photo-1600011689032-8b628b8a8747?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 98,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'A palace in the sky. The ultimate in royal luxury celebrations.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary],
    isFeatured: true,
    featuredRank: 2
  },
  {
    id: 'v-venue-5',
    name: 'City Palace Lawns',
    category: 'Venues',
    city: 'Jaipur',
    rating: 4.8,
    reviewsCount: 267,
    completedBookings: 134,
    price: '₹2,500 - ₹4,500 per plate',
    capacity: '200 - 1000 Guests',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 95,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Royal heritage venue with majestic architecture and lush gardens.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Anniversary, CelebrationType.Engagement]
  },
  {
    id: 'v-venue-6',
    name: 'Coastal Breeze Resort',
    category: 'Venues',
    city: 'Mumbai',
    rating: 4.5,
    reviewsCount: 145,
    completedBookings: 98,
    price: '₹1,200 - ₹2,000 per plate',
    capacity: '100 - 500 Guests',
    image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 88,
    responseTime: '< 6 hours',
    responseSLA: 6,
    description: 'Beachfront venue perfect for destination-style celebrations in the city.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Anniversary]
  },

  // ======== PHOTOGRAPHERS ========
  {
    id: 'v2',
    name: 'Pixel Perfect Stories',
    category: 'Photographers',
    city: 'Delhi NCR',
    rating: 4.9,
    reviewsCount: 89,
    completedBookings: 124,
    price: '₹80,000 per day',
    image: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 88,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Cinematic storytelling with a focus on raw emotions and high-end editing.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Engagement, CelebrationType.BabyShower]
  },
  {
    id: 'v-photo-2',
    name: 'Memories by Arjun',
    category: 'Photographers',
    city: 'Mumbai',
    rating: 4.8,
    reviewsCount: 178,
    completedBookings: 245,
    price: '₹60,000 - ₹1,20,000 per day',
    image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 91,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Award-winning wedding and event photographer with 15+ years experience.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary],
    isFeatured: true,
    featuredRank: 3
  },
  {
    id: 'v-photo-3',
    name: 'Candid Clicks Studio',
    category: 'Photographers',
    city: 'Bangalore',
    rating: 4.7,
    reviewsCount: 134,
    completedBookings: 189,
    price: '₹50,000 - ₹90,000 per day',
    image: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 86,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Specialists in candid photography and cinematic wedding films.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.BabyShower, CelebrationType.Graduation]
  },
  {
    id: 'v-photo-4',
    name: 'Royal Frames Photography',
    category: 'Photographers',
    city: 'Jaipur',
    rating: 4.8,
    reviewsCount: 98,
    completedBookings: 156,
    price: '₹45,000 - ₹85,000 per day',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 89,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Capturing royal celebrations in the Pink City for over a decade.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary]
  },
  {
    id: 'v-photo-5',
    name: 'Hyderabad Lens Works',
    category: 'Photographers',
    city: 'Hyderabad',
    rating: 4.6,
    reviewsCount: 112,
    completedBookings: 167,
    price: '₹40,000 - ₹75,000 per day',
    image: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 84,
    responseTime: '< 5 hours',
    responseSLA: 5,
    description: 'Contemporary photography with a touch of traditional elegance.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Engagement]
  },

  // ======== CATERING ========
  {
    id: 'v3',
    name: 'Celebration Delights Catering',
    category: 'Catering',
    city: 'Mumbai',
    rating: 4.7,
    reviewsCount: 203,
    completedBookings: 312,
    price: '₹800 - ₹1,500 per plate',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 91,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Multi-cuisine catering for all types of celebrations.',
    celebrationTypes: [CelebrationType.Birthday, CelebrationType.Wedding, CelebrationType.Anniversary, CelebrationType.Graduation, CelebrationType.Housewarming]
  },
  {
    id: 'v-catering-2',
    name: 'Royal Feast Caterers',
    category: 'Catering',
    city: 'Delhi NCR',
    rating: 4.8,
    reviewsCount: 287,
    completedBookings: 423,
    price: '₹700 - ₹1,800 per plate',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 93,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Premium North Indian and Mughlai cuisine specialists.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary, CelebrationType.CorporateFarewell]
  },
  {
    id: 'v-catering-3',
    name: 'South Spice Caterers',
    category: 'Catering',
    city: 'Bangalore',
    rating: 4.6,
    reviewsCount: 156,
    completedBookings: 234,
    price: '₹600 - ₹1,200 per plate',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 87,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Authentic South Indian and multi-cuisine catering services.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Housewarming, CelebrationType.BabyShower]
  },
  {
    id: 'v-catering-4',
    name: 'Biryani House Caterers',
    category: 'Catering',
    city: 'Hyderabad',
    rating: 4.9,
    reviewsCount: 345,
    completedBookings: 512,
    price: '₹500 - ₹1,000 per plate',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 95,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Famous Hyderabadi biryani and royal Nizami cuisine experts.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Anniversary, CelebrationType.Engagement]
  },
  {
    id: 'v-catering-5',
    name: 'Rajwada Bhojanalaya',
    category: 'Catering',
    city: 'Jaipur',
    rating: 4.7,
    reviewsCount: 178,
    completedBookings: 289,
    price: '₹550 - ₹1,100 per plate',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 88,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Authentic Rajasthani cuisine with royal thali experience.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Anniversary, CelebrationType.Housewarming]
  },

  // ======== DECORATORS ========
  {
    id: 'v-decor-1',
    name: 'Floral Fantasy Decor',
    category: 'Decorators',
    city: 'Mumbai',
    rating: 4.8,
    reviewsCount: 167,
    completedBookings: 234,
    price: '₹50,000 - ₹3,00,000',
    image: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 92,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Luxury floral and themed decorations for all occasions.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary, CelebrationType.Birthday]
  },
  {
    id: 'v-decor-2',
    name: 'Dream Decor Delhi',
    category: 'Decorators',
    city: 'Delhi NCR',
    rating: 4.7,
    reviewsCount: 198,
    completedBookings: 312,
    price: '₹40,000 - ₹2,50,000',
    image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 89,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Contemporary and traditional decor themes for every celebration.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.BabyShower, CelebrationType.Housewarming]
  },
  {
    id: 'v-decor-3',
    name: 'Garden Glory Decorators',
    category: 'Decorators',
    city: 'Bangalore',
    rating: 4.6,
    reviewsCount: 134,
    completedBookings: 189,
    price: '₹35,000 - ₹2,00,000',
    image: 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 85,
    responseTime: '< 5 hours',
    responseSLA: 5,
    description: 'Nature-inspired decorations with sustainable materials.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.BabyShower]
  },
  {
    id: 'v-decor-4',
    name: 'Royal Rajputana Decor',
    category: 'Decorators',
    city: 'Jaipur',
    rating: 4.9,
    reviewsCount: 156,
    completedBookings: 178,
    price: '₹60,000 - ₹4,00,000',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 94,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Majestic royal-themed decorations for destination weddings.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary],
    isFeatured: true,
    featuredRank: 4
  },
  {
    id: 'v-decor-5',
    name: 'Nizami Decor House',
    category: 'Decorators',
    city: 'Hyderabad',
    rating: 4.7,
    reviewsCount: 145,
    completedBookings: 201,
    price: '₹45,000 - ₹2,80,000',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 87,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Elegant Nizami and modern fusion decoration styles.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Anniversary]
  },

  // ======== MAKEUP ARTISTS ========
  {
    id: 'v-makeup-1',
    name: 'Glamour by Priya',
    category: 'Makeup Artists',
    city: 'Mumbai',
    rating: 4.9,
    reviewsCount: 234,
    completedBookings: 345,
    price: '₹25,000 - ₹75,000',
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 95,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Celebrity makeup artist specializing in bridal and editorial looks.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary],
    isFeatured: true,
    featuredRank: 5
  },
  {
    id: 'v-makeup-2',
    name: 'Bridal Beauty Studio',
    category: 'Makeup Artists',
    city: 'Delhi NCR',
    rating: 4.8,
    reviewsCount: 189,
    completedBookings: 278,
    price: '₹20,000 - ₹60,000',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 91,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Expert bridal makeup with airbrush and HD techniques.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Birthday]
  },
  {
    id: 'v-makeup-3',
    name: 'Radiance Makeovers',
    category: 'Makeup Artists',
    city: 'Bangalore',
    rating: 4.7,
    reviewsCount: 156,
    completedBookings: 212,
    price: '₹15,000 - ₹45,000',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 87,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Natural and glamorous looks for all skin tones.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Graduation]
  },
  {
    id: 'v-makeup-4',
    name: 'Hyderabadi Dulhan Studio',
    category: 'Makeup Artists',
    city: 'Hyderabad',
    rating: 4.6,
    reviewsCount: 134,
    completedBookings: 189,
    price: '₹12,000 - ₹40,000',
    image: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 84,
    responseTime: '< 5 hours',
    responseSLA: 5,
    description: 'Traditional and contemporary bridal looks.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary]
  },
  {
    id: 'v-makeup-5',
    name: 'Pink City Makeovers',
    category: 'Makeup Artists',
    city: 'Jaipur',
    rating: 4.8,
    reviewsCount: 112,
    completedBookings: 156,
    price: '₹18,000 - ₹55,000',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 89,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Royal Rajputana bridal makeovers for destination brides.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement]
  },

  // ======== EVENT PLANNERS ========
  {
    id: 'v-planner-1',
    name: 'Eventify Pro',
    category: 'Event Planners',
    city: 'Mumbai',
    rating: 4.8,
    reviewsCount: 178,
    completedBookings: 234,
    price: '₹1,00,000 - ₹10,00,000',
    image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 94,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Full-service event planning for weddings and corporate events.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.CorporateFarewell, CelebrationType.Anniversary]
  },
  {
    id: 'v-planner-2',
    name: 'Wedding Wonders Delhi',
    category: 'Event Planners',
    city: 'Delhi NCR',
    rating: 4.9,
    reviewsCount: 213,
    completedBookings: 189,
    price: '₹1,50,000 - ₹15,00,000',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 96,
    responseTime: '< 1 hour',
    responseSLA: 1,
    description: 'Luxury wedding planning with white-glove service.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement]
  },
  {
    id: 'v-planner-3',
    name: 'Celebrations Unlimited',
    category: 'Event Planners',
    city: 'Bangalore',
    rating: 4.6,
    reviewsCount: 145,
    completedBookings: 167,
    price: '₹75,000 - ₹5,00,000',
    image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c138?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 86,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Creative event solutions for birthdays to big fat weddings.',
    celebrationTypes: [CelebrationType.Birthday, CelebrationType.Wedding, CelebrationType.BabyShower, CelebrationType.Graduation]
  },

  // ======== ENTERTAINMENT ========
  {
    id: 'v-ent-1',
    name: 'Rhythm Nation Band',
    category: 'Entertainment',
    city: 'Mumbai',
    rating: 4.8,
    reviewsCount: 189,
    completedBookings: 256,
    price: '₹50,000 - ₹2,00,000',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 93,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Professional wedding band with Bollywood and international repertoire.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Birthday, CelebrationType.CorporateFarewell]
  },
  {
    id: 'v-ent-2',
    name: 'DJ Spinmaster',
    category: 'Entertainment',
    city: 'Delhi NCR',
    rating: 4.7,
    reviewsCount: 234,
    completedBookings: 378,
    price: '₹30,000 - ₹1,00,000',
    image: 'https://images.unsplash.com/photo-1571266028243-d220c6a3990d?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 88,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'High-energy DJ with professional sound and lighting setup.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Birthday, CelebrationType.Graduation, CelebrationType.CorporateFarewell]
  },
  {
    id: 'v-ent-3',
    name: 'Classical Fusion Orchestra',
    category: 'Entertainment',
    city: 'Bangalore',
    rating: 4.9,
    reviewsCount: 123,
    completedBookings: 145,
    price: '₹75,000 - ₹3,00,000',
    image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 95,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Live orchestra with classical Indian and Western fusion performances.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Anniversary, CelebrationType.Engagement]
  },
  {
    id: 'v-ent-4',
    name: 'Qawwali Nights',
    category: 'Entertainment',
    city: 'Hyderabad',
    rating: 4.8,
    reviewsCount: 145,
    completedBookings: 189,
    price: '₹40,000 - ₹1,50,000',
    image: 'https://images.unsplash.com/photo-1598387993441-a364f854c3e1?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 90,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Soulful Sufi and Qawwali performances for sangeet nights.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Engagement, CelebrationType.Anniversary]
  },

  // ======== CAKES & DESSERTS ========
  {
    id: 'v-cake-1',
    name: 'The Cake Studio',
    category: 'Cakes & Desserts',
    city: 'Mumbai',
    rating: 4.9,
    reviewsCount: 278,
    completedBookings: 456,
    price: '₹500 - ₹2,000 per kg',
    image: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=800&q=80',
    isPremium: true,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Curated',
    valueScore: 96,
    responseTime: '< 2 hours',
    responseSLA: 2,
    description: 'Award-winning custom cakes and dessert tables.',
    celebrationTypes: [CelebrationType.Birthday, CelebrationType.Wedding, CelebrationType.Anniversary, CelebrationType.BabyShower]
  },
  {
    id: 'v-cake-2',
    name: 'Sweet Dreams Bakery',
    category: 'Cakes & Desserts',
    city: 'Delhi NCR',
    rating: 4.7,
    reviewsCount: 198,
    completedBookings: 312,
    price: '₹400 - ₹1,500 per kg',
    image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 88,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Artisanal cakes with premium ingredients and unique flavors.',
    celebrationTypes: [CelebrationType.Birthday, CelebrationType.Wedding, CelebrationType.Graduation]
  },
  {
    id: 'v-cake-3',
    name: 'Bangalore Bakes',
    category: 'Cakes & Desserts',
    city: 'Bangalore',
    rating: 4.6,
    reviewsCount: 156,
    completedBookings: 234,
    price: '₹350 - ₹1,200 per kg',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 85,
    responseTime: '< 5 hours',
    responseSLA: 5,
    description: 'Eggless and vegan options with creative designs.',
    celebrationTypes: [CelebrationType.Birthday, CelebrationType.BabyShower, CelebrationType.Housewarming]
  },
  {
    id: 'v-cake-4',
    name: 'Royal Mithai & Cakes',
    category: 'Cakes & Desserts',
    city: 'Jaipur',
    rating: 4.8,
    reviewsCount: 134,
    completedBookings: 189,
    price: '₹300 - ₹1,000 per kg',
    image: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 89,
    responseTime: '< 3 hours',
    responseSLA: 3,
    description: 'Fusion of traditional Indian sweets with modern cake designs.',
    celebrationTypes: [CelebrationType.Wedding, CelebrationType.Anniversary, CelebrationType.Birthday]
  },
  {
    id: 'v-cake-5',
    name: 'Irani Cafe Desserts',
    category: 'Cakes & Desserts',
    city: 'Hyderabad',
    rating: 4.7,
    reviewsCount: 112,
    completedBookings: 167,
    price: '₹250 - ₹900 per kg',
    image: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=800&q=80',
    isPremium: false,
    isVerified: true,
    verificationStatus: VendorVerificationStatus.Approved,
    trustTier: 'Verified',
    valueScore: 87,
    responseTime: '< 4 hours',
    responseSLA: 4,
    description: 'Classic Irani bakery treats with modern celebration cakes.',
    celebrationTypes: [CelebrationType.Birthday, CelebrationType.Anniversary, CelebrationType.Graduation]
  }
];


// ============================================
// PLANNING TASKS (Legacy - will be deprecated)
// ============================================
export const PLANNING_TASKS: PlanningTask[] = [
  { id: 't1', title: 'Determine Event Budget', description: 'Set your total budget and priorities.', category: 'Finance', status: 'done', priority: 'high', deadlineMonthsOut: 12 },
  { id: 't2', title: 'Book Venue', description: 'Venues get booked early for popular dates.', category: 'Venue', status: 'todo', priority: 'high', deadlineMonthsOut: 12, recommendedVendorIds: ['v1'] },
  { id: 't3', title: 'Hire Photographer', description: 'Secure your date with a professional storyteller.', category: 'Photography', status: 'todo', priority: 'medium', deadlineMonthsOut: 10, recommendedVendorIds: ['v2'] }
];

// ============================================
// REAL CELEBRATIONS (Updated from weddings)
// ============================================
export const REAL_WEDDINGS: RealWedding[] = [
  { id: 'rw1', couple: 'Anita & Rahul', city: 'Udaipur', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80', vendorCount: 12, budgetRange: '₹25L - ₹50L', vendorsUsed: ['v1', 'v2'] },
  { id: 'rw2', couple: 'Sanya & Vikrant', city: 'Jaipur', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80', vendorCount: 18, budgetRange: '₹50L - ₹1Cr', vendorsUsed: ['v1'] },
  { id: 'rw3', couple: 'Megha & Arjun', city: 'Goa', image: 'https://images.unsplash.com/photo-1542332213-31f87348057f?auto=format&fit=crop&w=600&q=80', vendorCount: 9, budgetRange: '₹15L - ₹25L', vendorsUsed: ['v2'] }
];

// ============================================
// FEATURED EXPERIENCES
// ============================================
export const FEATURED_EXPERIENCES: FeaturedExperience[] = [
  { id: 'e1', title: 'Venue under ₹15L', description: 'Luxury meets affordability. Handpicked budget venues.', icon: 'Home', filters: { budget: '₹50K-1L', category: 'Venues' } },
  { id: 'e2', title: 'Destination Dreams', description: 'Plan the perfect beach or palace celebration remotely.', icon: 'Palmtree', filters: { style: 'Destination' } },
  { id: 'e3', title: 'Premium Concierge', description: 'Our high-end experts handle everything for you.', icon: 'Sparkles', filters: { style: 'Royal' } },
  { id: 'e4', title: 'Intimate Gatherings', description: 'Small, meaningful celebrations under 50 guests.', icon: 'Heart', filters: { guests: '< 50' } }
];

// ============================================
// PLATFORM FEATURES
// ============================================
export const PLATFORM_FEATURES: PlatformFeature[] = [
  { feature_name: "Token Booking", description: "Reserve your date with a secure booking token." },
  { feature_name: "Trust Scores", description: "Decision intelligence based on real performance data." },
  { feature_name: "Verified Vendors", description: "All vendors are verified before listing." }
];

// ============================================
// TOKEN CONFIGURATION
// ============================================
export const TOKEN_CONFIG = {
  tokenPercentage: 15, // 15% of total booking value
  minPercentage: 10,
  maxPercentage: 25,
  cancellationTerms: [
    { period: '30+ days before', refundPercent: 100 },
    { period: '14-30 days before', refundPercent: 75 },
    { period: '7-14 days before', refundPercent: 50 },
    { period: 'Less than 7 days', refundPercent: 0 }
  ]
};
