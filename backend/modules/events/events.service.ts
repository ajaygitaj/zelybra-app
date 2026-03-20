import { db } from '@/db';
import { events, eventTicketTiers, vendorProfiles } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import type { Event, NewEvent, NewEventTicketTier } from '@/db/schema';

// ─── VENDOR ACTIONS ────────────────────────────────────────────────────────

export async function createVendorEvent(vendorId: string, data: any) {
  try {
    const [newEvent] = await db
      .insert(events)
      .values({
        vendorId,
        title: data.title,
        description: data.description,
        category: data.category,
        venue: data.venue,
        city: data.city,
        date: data.date, // Expect 'YYYY-MM-DD'
        time: data.time,
        coverImage: data.coverImage,
        isFree: data.isFree,
        status: 'pending', // Always pending first for admin approval
      })
      .returning();

    if (data.ticketTiers && data.ticketTiers.length > 0) {
      const formattedTiers: NewEventTicketTier[] = data.ticketTiers.map((tier: any) => ({
        eventId: newEvent.id,
        name: tier.name,
        price: tier.price,
        capacity: tier.capacity,
        description: tier.description,
      }));

      await db.insert(eventTicketTiers).values(formattedTiers);
    }

    return newEvent;
  } catch (error) {
    console.error('Error creating vendor event:', error);
    return { error: 'Failed to create event', statusCode: 500 };
  }
}

export async function getVendorEvents(vendorId: string) {
  try {
    return await db.query.events.findMany({
      where: eq(events.vendorId, vendorId),
      orderBy: [desc(events.createdAt)],
      with: {
        ticketTiers: true,
      },
    });
  } catch (error) {
    console.error('Error fetching vendor events:', error);
    return null;
  }
}

export async function updateVendorEvent(eventId: string, vendorId: string, data: Partial<NewEvent>) {
  try {
    const existing = await db.query.events.findFirst({
      where: and(eq(events.id, eventId), eq(events.vendorId, vendorId)),
    });
    if (!existing) return { error: 'Not found', statusCode: 404 };

    // Vendors can only update details, but if they change it drastically, what happens to approval?
    // For MVP, allow them to update basics.
    await db
      .update(events)
      .set({
        title: data.title !== undefined ? data.title : existing.title,
        description: data.description !== undefined ? data.description : existing.description,
        coverImage: data.coverImage !== undefined ? data.coverImage : existing.coverImage,
        // Wait on changing dates/venues for MVP to simplify ticket logistics
      })
      .where(eq(events.id, eventId));

    return { success: true };
  } catch (error) {
    console.error('Error updating vendor event:', error);
    return { error: 'Failed to update event', statusCode: 500 };
  }
}

// ─── ADMIN ACTIONS ─────────────────────────────────────────────────────────

export async function getAdminEvents() {
  try {
    return await db.query.events.findMany({
      orderBy: [desc(events.createdAt)],
      with: {
        vendor: {
          columns: {
            businessName: true,
            slug: true,
          },
        },
        ticketTiers: true,
      },
    });
  } catch (error) {
    console.error('Error fetching admin events:', error);
    return null;
  }
}

export async function updateAdminEventStatus(eventId: string, status: any, placement: any) {
  try {
    await db
      .update(events)
      .set({
        status,
        placement,
      })
      .where(eq(events.id, eventId));
    return { success: true };
  } catch (error) {
    console.error('Error updating admin event:', error);
    return { error: 'Failed to update event', statusCode: 500 };
  }
}

// ─── PUBLIC ACTIONS ────────────────────────────────────────────────────────

export async function getPublicEvents(filters?: { city?: string; placement?: 'hero' | 'spotlight' }) {
  try {
    const conditions = [eq(events.status, 'live')];

    if (filters?.city) {
      conditions.push(eq(events.city, filters.city));
    }
    if (filters?.placement) {
      conditions.push(eq(events.placement, filters.placement));
    }

    return await db.query.events.findMany({
      where: and(...conditions),
      orderBy: [desc(events.createdAt)],
      with: {
        vendor: {
          columns: {
            businessName: true,
            slug: true,
          },
        },
        ticketTiers: true,
      },
    });
  } catch (error) {
    console.error('Error fetching public events:', error);
    return [];
  }
}

export async function getPublicEventById(eventId: string) {
  try {
    return await db.query.events.findFirst({
      where: and(eq(events.id, eventId), eq(events.status, 'live')),
      with: {
        vendor: true,
        ticketTiers: true,
      },
    });
  } catch (error) {
    console.error('Error fetching event by id:', error);
    return null;
  }
}

export async function bookEventTicket(userId: string, eventId: string, ticketTierId: string, quantity: number) {
  try {
    return await db.transaction(async (tx) => {
      // 1. Check if the event exists and is live
      const event = await tx.query.events.findFirst({
        where: and(eq(events.id, eventId), eq(events.status, 'live')),
      });
      if (!event) return { error: 'Event not found or not live', statusCode: 404 };

      // 2. Fetch the ticket tier
      const tier = await tx.query.eventTicketTiers.findFirst({
        where: and(eq(eventTicketTiers.id, ticketTierId), eq(eventTicketTiers.eventId, eventId)),
      });
      if (!tier) return { error: 'Ticket tier not found for this event', statusCode: 404 };

      // 3. Verify capacity
      if (tier.soldCount + quantity > tier.capacity) {
        return { error: 'Not enough tickets available', statusCode: 400 };
      }

      // 4. Create booking
      const totalAmount = tier.price * quantity;
      
      // Import needed from db/schema
      const { eventBookings } = await import('@/db/schema');
      const [booking] = await tx.insert(eventBookings).values({
        userId,
        eventId,
        ticketTierId,
        quantity,
        totalAmount,
        status: 'pending', // Simulate pending until payment is actually integrated
      }).returning();

      // 5. Update sold count
      await tx.update(eventTicketTiers)
        .set({ soldCount: tier.soldCount + quantity })
        .where(eq(eventTicketTiers.id, ticketTierId));

      return { booking };
    });
  } catch (error) {
    console.error('Error booking ticket:', error);
    return { error: 'Failed to complete booking', statusCode: 500 };
  }
}
