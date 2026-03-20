import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  await sql`
    ALTER TABLE vendor_services 
    ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS image_url text
  `;

  await sql`
    UPDATE vendor_services
    SET 
      category  = COALESCE((guest_slabs->>'category')::text, ''),
      city      = COALESCE((guest_slabs->>'city')::text, ''),
      image_url = NULLIF((guest_slabs->>'imageUrl')::text, '')
    WHERE guest_slabs IS NOT NULL
  `;

  console.log('Migration complete');
}

main().catch(e => { console.error(e); process.exit(1); });
