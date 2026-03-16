/**
 * Zelybra Database Seed Script — Drizzle ORM version
 * Focus: Kerala — Kochi, Trivandrum, Calicut
 *
 * Run: npm run db:seed
 */

import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import * as schema from './schema';

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

// ─────────────────────────────────────────────────────────────────────────────
// PACKAGES
// ─────────────────────────────────────────────────────────────────────────────

const packageSeed: schema.NewPackage[] = [
  // ── WEDDING ──
  {
    name: 'Essential Wedding Package',
    slug: 'essential-wedding',
    celebrationType: 'wedding',
    tier: 'essential',
    guestRangeMin: 50,
    guestRangeMax: 150,
    basePrice: 150000,
    shortDescription: 'Everything you need for a beautiful wedding on a budget',
    description:
      'Photography, decoration, and catering for intimate weddings up to 150 guests.',
    coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800',
    services: [
      { category: 'Photography', description: 'Full-day photography (8 hrs)', is_required: true },
      { category: 'Decoration', description: 'Basic floral decoration', is_required: true },
      { category: 'Catering', description: 'Buffet for up to 150 guests', is_required: true },
      { category: 'Makeup', description: 'Bridal makeup & hair', is_required: false },
    ],
    isActive: true,
    sortOrder: 1,
  },
  {
    name: 'Premium Wedding Package',
    slug: 'premium-wedding',
    celebrationType: 'wedding',
    tier: 'premium',
    guestRangeMin: 100,
    guestRangeMax: 300,
    basePrice: 350000,
    shortDescription: 'A premium experience for your most important day',
    description: 'Photography, videography, live music, and premium decoration for 100–300 guests.',
    coverImage: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800',
    services: [
      { category: 'Photography', description: 'Full-day photo + cinematic video', is_required: true },
      { category: 'Videography', description: 'Cinematic film with drone shots', is_required: true },
      { category: 'Decoration', description: 'Premium floral & draping', is_required: true },
      { category: 'Catering', description: 'Live counter catering 300 guests', is_required: true },
      { category: 'Entertainment', description: 'Live music or DJ 4 hrs', is_required: false },
      { category: 'Makeup', description: 'Bridal + bridesmaid makeup', is_required: false },
    ],
    isActive: true,
    sortOrder: 2,
  },
  {
    name: 'Grand Wedding Package',
    slug: 'grand-wedding',
    celebrationType: 'wedding',
    tier: 'grand',
    guestRangeMin: 200,
    guestRangeMax: 9999,
    basePrice: 750000,
    shortDescription: 'The ultimate luxury wedding experience',
    description: 'Lavish wedding with premium vendors, dedicated coordinator, and luxury touches.',
    coverImage: 'https://images.unsplash.com/photo-1470290378698-263fa7ca60ab?w=800',
    services: [
      { category: 'Photography', description: 'Multi-photographer team + cinematic video', is_required: true },
      { category: 'Videography', description: 'Multi-camera film + highlight reel', is_required: true },
      { category: 'Decoration', description: 'Luxury floral & theme decor + entrance arch', is_required: true },
      { category: 'Catering', description: 'Multi-cuisine live counters 500+ guests', is_required: true },
      { category: 'Entertainment', description: 'Live band + DJ + sangeet', is_required: true },
      { category: 'Makeup', description: 'Full bridal party makeup', is_required: true },
      { category: 'Venue', description: 'Premium venue booking assistance', is_required: false },
      { category: 'Coordinator', description: 'Dedicated wedding coordinator', is_required: false },
    ],
    isActive: true,
    sortOrder: 3,
  },
  // ── BIRTHDAY ──
  {
    name: 'Essential Birthday Package',
    slug: 'essential-birthday',
    celebrationType: 'birthday',
    tier: 'essential',
    guestRangeMin: 20,
    guestRangeMax: 80,
    basePrice: 25000,
    shortDescription: 'Make birthdays special with curated decor & photography',
    description: 'Photography, balloon decoration, and cake service for intimate birthday parties.',
    coverImage: 'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?w=800',
    services: [
      { category: 'Photography', description: 'Birthday party photography 3 hrs', is_required: true },
      { category: 'Decoration', description: 'Balloon & themed decoration', is_required: true },
      { category: 'Catering', description: 'Snacks & cake service', is_required: false },
    ],
    isActive: true,
    sortOrder: 4,
  },
  {
    name: 'Premium Birthday Package',
    slug: 'premium-birthday',
    celebrationType: 'birthday',
    tier: 'premium',
    guestRangeMin: 50,
    guestRangeMax: 200,
    basePrice: 75000,
    shortDescription: 'Throw the ultimate birthday bash',
    description: 'Photography, videography, premium decoration, entertainment & catering.',
    coverImage: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800',
    services: [
      { category: 'Photography', description: 'Full event photo + video', is_required: true },
      { category: 'Decoration', description: 'Premium themed decoration with props', is_required: true },
      { category: 'Entertainment', description: 'DJ or live music 3 hrs', is_required: true },
      { category: 'Catering', description: 'Buffet catering 200 guests', is_required: false },
    ],
    isActive: true,
    sortOrder: 5,
  },
  // ── ANNIVERSARY ──
  {
    name: 'Romantic Anniversary Package',
    slug: 'romantic-anniversary',
    celebrationType: 'anniversary',
    tier: 'premium',
    guestRangeMin: 2,
    guestRangeMax: 50,
    basePrice: 45000,
    shortDescription: 'Celebrate love with a romantic setup',
    description: 'Romantic decoration, couple photography, and private dinner experience.',
    coverImage: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800',
    services: [
      { category: 'Photography', description: 'Couple session 2 hrs', is_required: true },
      { category: 'Decoration', description: 'Romantic floral & candle setup', is_required: true },
      { category: 'Catering', description: 'Private dinner for two', is_required: false },
    ],
    isActive: true,
    sortOrder: 6,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR SEED DATA
// ─────────────────────────────────────────────────────────────────────────────

interface VendorSeedEntry {
  profile: Omit<schema.NewVendorProfile, 'userId'>;
  services: Omit<typeof schema.vendorServices.$inferInsert, 'id' | 'vendorId' | 'createdAt'>[];
  phone: string; // seed phone to create a user row
}

const vendorSeed: VendorSeedEntry[] = [
  {
    phone: '+918000100001',
    profile: {
      businessName: 'Frame & Forever Photography',
      slug: 'frame-and-forever-photography',
      category: ['Photography', 'Videography'],
      cities: ['Kochi', 'Trivandrum', 'Thrissur'],
      description: 'Award-winning wedding and event photographers across Kerala for over 8 years.',
      trustTier: 'curated',
      verificationStatus: 'approved',
      isFeatured: true,
      featuredRank: 1,
      coverImage: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800',
      galleryImages: [
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=400',
        'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=400',
      ],
      minPrice: 35000,
      maxPrice: 120000,
      contactPhone: '+919876543210',
      whatsappNumber: '+919876543210',
    },
    services: [
      {
        serviceName: 'Wedding Photography',
        description: 'Full-day coverage by 2 photographers',
        basePrice: 45000,
        inclusions: ['300+ edited photos', 'Online gallery', 'USB drive', 'Pre-wedding shoot'],
        exclusions: ['Video coverage', 'Album printing'],
        isActive: true,
      },
      {
        serviceName: 'Wedding Cinematography',
        description: 'Cinematic film with drone aerial shots',
        basePrice: 60000,
        inclusions: ['Feature film (10 min)', 'Highlight reel (3 min)', 'Drone shots'],
        exclusions: ['Photo coverage'],
        isActive: true,
      },
      {
        serviceName: 'Birthday Photography',
        description: 'Birthday party photography (4 hrs)',
        basePrice: 12000,
        inclusions: ['150+ edited photos', 'Same-day delivery'],
        exclusions: ['Video coverage'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100002',
    profile: {
      businessName: 'Bloom & Bliss Decorators',
      slug: 'bloom-and-bliss-decorators',
      category: ['Decoration'],
      cities: ['Kochi', 'Thrissur', 'Trivandrum'],
      description: "Kerala's premier event decoration company specializing in luxury floral arrangements.",
      trustTier: 'curated',
      verificationStatus: 'approved',
      isFeatured: true,
      featuredRank: 2,
      coverImage: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?w=800',
      galleryImages: [
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400',
      ],
      minPrice: 30000,
      maxPrice: 500000,
      contactPhone: '+919876543220',
      whatsappNumber: '+919876543220',
    },
    services: [
      {
        serviceName: 'Basic Floral Wedding Decor',
        description: 'Mandap + entrance arch + stage decoration',
        basePrice: 45000,
        inclusions: ['Mandap with floral', 'Entrance arch', 'Stage backdrop', '10 table centrepieces'],
        exclusions: ['Venue lighting', 'Draping'],
        isActive: true,
      },
      {
        serviceName: 'Premium Wedding Decoration',
        description: 'Full venue decoration with floral + draping + lighting',
        basePrice: 120000,
        inclusions: ['Full venue decor', 'Draping', 'LED lighting', 'Photo booth', 'Bridal car'],
        exclusions: ['Venue cost'],
        isActive: true,
      },
      {
        serviceName: 'Birthday Decoration',
        description: 'Balloon + themed decoration',
        basePrice: 8000,
        inclusions: ['Balloon arch', 'Theme props', 'Cake table setup'],
        exclusions: ['Catering'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100003',
    profile: {
      businessName: 'Royal Kerala Catering',
      slug: 'royal-kerala-catering',
      category: ['Catering'],
      cities: ['Kochi', 'Thrissur', 'Trivandrum', 'Calicut'],
      description: 'Expert caterers in authentic Kerala cuisine and multi-cuisine options. Trusted by 1000+ families.',
      trustTier: 'curated',
      verificationStatus: 'approved',
      isFeatured: true,
      featuredRank: 3,
      coverImage: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800',
      galleryImages: [],
      minPrice: 350,
      maxPrice: 1200,
      contactPhone: '+919876543230',
      whatsappNumber: '+919876543230',
      metadata: { price_unit: 'per_person' },
    },
    services: [
      {
        serviceName: 'Traditional Kerala Sadya',
        description: 'Authentic 26-item Kerala sadya on banana leaf',
        basePrice: 400,
        pricePerGuest: 400,
        inclusions: ['26-item sadya', 'Payasam (3 types)', 'Banana leaf service', 'Staff'],
        exclusions: ['Non-veg', 'Venue setup'],
        isActive: true,
      },
      {
        serviceName: 'Multi-Cuisine Buffet',
        description: 'Veg + Non-veg buffet with live counters',
        basePrice: 650,
        pricePerGuest: 650,
        inclusions: ['Starters', 'Main course', 'Desserts', 'Soft drinks', '2 live counters'],
        exclusions: ['Liquor', 'Wedding cake'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100004',
    profile: {
      businessName: 'Glamour Studio by Priya',
      slug: 'glamour-studio-by-priya',
      category: ['Makeup'],
      cities: ['Kochi', 'Trivandrum'],
      description: 'Celebrity makeup artist with 10+ years experience in bridal makeup and fashion styling.',
      trustTier: 'curated',
      verificationStatus: 'approved',
      isFeatured: true,
      featuredRank: 4,
      coverImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800',
      galleryImages: [],
      minPrice: 8000,
      maxPrice: 50000,
      contactPhone: '+919876543240',
      whatsappNumber: '+919876543240',
    },
    services: [
      {
        serviceName: 'Bridal Makeup',
        description: 'Full bridal makeup with hair styling',
        basePrice: 15000,
        inclusions: ['HD/Airbrush makeup', 'Hair styling', 'Touch-up kit', '8-hr stay'],
        exclusions: ['Pre-wedding makeup', 'Bridesmaid charges'],
        isActive: true,
      },
      {
        serviceName: 'Party Makeup',
        description: 'Occasion makeup for guests and family',
        basePrice: 3500,
        inclusions: ['Full face makeup', 'Hair styling'],
        exclusions: ['Bridal services'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100005',
    profile: {
      businessName: 'Beats & Vibes Entertainment',
      slug: 'beats-and-vibes-entertainment',
      category: ['Entertainment'],
      cities: ['Kochi', 'Thrissur', 'Trivandrum', 'Calicut'],
      description: "Kerala's top DJ and live entertainment provider. Wedding sangeets to corporate parties.",
      trustTier: 'verified',
      verificationStatus: 'approved',
      isFeatured: true,
      featuredRank: 5,
      coverImage: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=800',
      galleryImages: [],
      minPrice: 15000,
      maxPrice: 80000,
      contactPhone: '+919876543250',
      whatsappNumber: '+919876543250',
    },
    services: [
      {
        serviceName: 'DJ for Wedding',
        description: 'Professional DJ setup for 6 hours',
        basePrice: 25000,
        inclusions: ['DJ equipment', 'Sound system', 'Lights', 'MC/Anchor', '2 sets'],
        exclusions: ['Venue generator'],
        isActive: true,
      },
      {
        serviceName: 'DJ for Birthday',
        description: 'Birthday party DJ setup for 3 hours',
        basePrice: 12000,
        inclusions: ['DJ setup', 'Party lights', 'Fog machine'],
        exclusions: ['Sound system rental'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100006',
    profile: {
      businessName: 'Malabar Palace Banquet Hall',
      slug: 'malabar-palace-banquet-hall',
      category: ['Venue'],
      cities: ['Kochi'],
      description: 'Luxurious banquet hall in central Kochi. AC, capacity 1000, state-of-the-art facilities.',
      trustTier: 'curated',
      verificationStatus: 'approved',
      isFeatured: true,
      featuredRank: 6,
      coverImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800',
      galleryImages: [],
      minPrice: 80000,
      maxPrice: 300000,
      contactPhone: '+919876543260',
      whatsappNumber: '+919876543260',
      metadata: { capacity: 1000, ac: true, parking: true },
    },
    services: [
      {
        serviceName: 'Full Day Venue Booking',
        description: 'Hall for 12 hours with basic setup',
        basePrice: 100000,
        inclusions: ['AC hall', 'Basic chairs & tables', 'Parking', 'Security', 'Power backup'],
        exclusions: ['Catering', 'Decoration'],
        isActive: true,
      },
      {
        serviceName: 'Half Day Venue Booking',
        description: 'Hall for 6 hours',
        basePrice: 60000,
        inclusions: ['AC hall', 'Basic setup', 'Parking'],
        exclusions: ['Catering', 'Decoration'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100007',
    profile: {
      businessName: 'Lumiere Lens Studios',
      slug: 'lumiere-lens-studios',
      category: ['Photography'],
      cities: ['Trivandrum', 'Kochi'],
      description: 'Artistic wedding photography with a storytelling approach. Every wedding is a unique narrative.',
      trustTier: 'verified',
      verificationStatus: 'approved',
      isFeatured: false,
      coverImage: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800',
      galleryImages: [],
      minPrice: 28000,
      maxPrice: 85000,
      contactPhone: '+919876543211',
      whatsappNumber: '+919876543211',
    },
    services: [
      {
        serviceName: 'Wedding Photography Package',
        description: '8-hour coverage with 2 photographers',
        basePrice: 38000,
        inclusions: ['400+ edited photos', 'Online gallery', '2 printed albums'],
        exclusions: ['Video', 'Drone'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100008',
    profile: {
      businessName: 'Malabar Feast Caterers',
      slug: 'malabar-feast-caterers',
      category: ['Catering'],
      cities: ['Calicut', 'Malappuram', 'Kannur'],
      description: 'Specialists in authentic Malabar cuisine — biriyani, pathiri, and more.',
      trustTier: 'verified',
      verificationStatus: 'approved',
      isFeatured: false,
      coverImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800',
      galleryImages: [],
      minPrice: 300,
      maxPrice: 800,
      contactPhone: '+919876543231',
      metadata: { price_unit: 'per_person' },
    },
    services: [
      {
        serviceName: 'Malabar Wedding Feast',
        description: 'Traditional Malabar wedding meals',
        basePrice: 350,
        pricePerGuest: 350,
        inclusions: ['Biriyani', 'Mutton/Chicken curry', 'Pathiri', 'Desserts'],
        exclusions: ['Veg sadya'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100009',
    profile: {
      businessName: 'Heritage Events Kerala',
      slug: 'heritage-events-kerala',
      category: ['Decoration', 'Venue'],
      cities: ['Trivandrum', 'Kochi'],
      description: 'Traditional Kerala-style decoration with contemporary touches. Expert in kasavu and flower setups.',
      trustTier: 'verified',
      verificationStatus: 'approved',
      isFeatured: false,
      coverImage: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=800',
      galleryImages: [],
      minPrice: 20000,
      maxPrice: 200000,
      contactPhone: '+919876543221',
    },
    services: [
      {
        serviceName: 'Traditional Kerala Wedding Decor',
        description: 'Authentic Kerala-style decoration',
        basePrice: 35000,
        inclusions: ['Banana leaves setup', 'Flower decorations', 'Nilavilakku', 'Traditional props'],
        exclusions: ['Sound system'],
        isActive: true,
      },
    ],
  },
  {
    phone: '+918000100010',
    profile: {
      businessName: 'Backwater Bliss Resort',
      slug: 'backwater-bliss-resort',
      category: ['Venue'],
      cities: ['Kochi', 'Alleppey'],
      description: 'Scenic backwater resort for intimate weddings. Stunning Kerala backwater views.',
      trustTier: 'curated',
      verificationStatus: 'approved',
      isFeatured: false,
      coverImage: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      galleryImages: [],
      minPrice: 60000,
      maxPrice: 250000,
      contactPhone: '+919876543261',
      metadata: { capacity: 300, outdoor: true, waterfront: true },
    },
    services: [
      {
        serviceName: 'Outdoor Wedding Venue',
        description: 'Waterfront lawn venue for up to 300 guests',
        basePrice: 75000,
        inclusions: ['Lawn setup', 'Basic chairs', 'Parking', 'Security'],
        exclusions: ['Catering', 'Decoration'],
        isActive: true,
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// SEED EXECUTION
// ─────────────────────────────────────────────────────────────────────────────

async function seedPackages() {
  console.log('Seeding packages...');
  for (const pkg of packageSeed) {
    await db
      .insert(schema.packages)
      .values(pkg)
      .onConflictDoUpdate({
        target: schema.packages.slug,
        set: {
          name: pkg.name,
          basePrice: pkg.basePrice,
          services: pkg.services,
          updatedAt: new Date(),
        },
      });
  }
  console.log(`  ✓ ${packageSeed.length} packages`);
}

async function seedVendors() {
  console.log('Seeding vendors...');
  let count = 0;

  for (const entry of vendorSeed) {
    // Upsert user row (Better Auth manages the auth side; we just need our users table row)
    const [user] = await db
      .insert(schema.users)
      .values({
        phone: entry.phone,
        fullName: entry.profile.businessName,
        role: 'vendor',
      })
      .onConflictDoUpdate({
        target: schema.users.phone,
        set: { fullName: entry.profile.businessName, role: 'vendor' },
      })
      .returning({ id: schema.users.id });

    // Upsert vendor profile
    const [profile] = await db
      .insert(schema.vendorProfiles)
      .values({ ...entry.profile, userId: user.id })
      .onConflictDoUpdate({
        target: schema.vendorProfiles.slug,
        set: {
          businessName: entry.profile.businessName,
          verificationStatus: entry.profile.verificationStatus,
          trustTier: entry.profile.trustTier,
          isFeatured: entry.profile.isFeatured ?? false,
          featuredRank: entry.profile.featuredRank ?? null,
          updatedAt: new Date(),
        },
      })
      .returning({ id: schema.vendorProfiles.id });

    // Replace services
    await db
      .delete(schema.vendorServices)
      .where(eq(schema.vendorServices.vendorId, profile.id));

    if (entry.services.length > 0) {
      await db.insert(schema.vendorServices).values(
        entry.services.map((s) => ({ pricePerGuest: null, guestSlabs: null, ...s, vendorId: profile.id })),
      );
    }

    count++;
    console.log(`  ✓ ${entry.profile.businessName}`);
  }

  console.log(`  ${count} vendor profiles seeded`);
}

async function main() {
  console.log('\n🌱 Zelybra seed starting...\n');

  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL not set in .env.local');
    process.exit(1);
  }

  await seedPackages();
  await seedVendors();

  console.log('\n✅ Seed complete!\n');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
