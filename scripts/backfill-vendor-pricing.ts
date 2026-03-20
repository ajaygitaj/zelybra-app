/**
 * One-time backfill: recalculate minPrice for all vendor profiles from their active services.
 * Run with: npx tsx scripts/backfill-vendor-pricing.ts
 */

import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(process.cwd(), '.env.local') });

const sql = neon(process.env.DATABASE_URL!);

async function backfill() {
  console.log('Backfilling vendor minPrice from active services...');

  // Update each vendor's minPrice to the minimum basePrice of their active services
  // Vendors with no active services get minPrice = 0
  const result = await sql`
    UPDATE vendor_profiles vp
    SET min_price = COALESCE(
      (
        SELECT MIN(base_price)
        FROM vendor_services vs
        WHERE vs.vendor_id = vp.id
          AND vs.is_active = true
      ),
      0
    ),
    updated_at = NOW()
    RETURNING id, business_name, min_price
  `;

  console.log(`Updated ${result.length} vendor profiles:`);
  for (const row of result) {
    console.log(`  ${row.business_name}: minPrice = ₹${row.min_price}`);
  }
  console.log('Done.');
}

backfill().catch((err) => {
  console.error('Backfill failed:', err);
  process.exit(1);
});
