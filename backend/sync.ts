import { PrismaClient, CanonicalStage } from '@prisma/client';
import { ZohoClient } from './zoho';

// Mock instances
const prisma = new PrismaClient();
const zoho = new ZohoClient({
  clientId: process.env.ZOHO_CLIENT_ID!,
  clientSecret: process.env.ZOHO_CLIENT_SECRET!,
  refreshToken: process.env.ZOHO_REFRESH_TOKEN!,
  redirectUri: '',
  baseUrl: 'https://www.zohoapis.com/crm/v2',
});

// --- Job: Sync Deals & Stage History ---
export async function syncDeals() {
  console.log('Starting Deal Sync...');
  
  // 1. Get last sync time from DB logs
  const lastSync = await prisma.syncLog.findFirst({
    where: { jobName: 'DEALS', status: 'SUCCESS' },
    orderBy: { startedAt: 'desc' },
  });

  // 2. Fetch modified deals from Zoho
  const deals = await zoho.getDeals(lastSync?.startedAt);

  // 3. Upsert Deals
  for (const zDeal of deals) {
    // 3a. Resolve Offer Type
    const zOffer = zDeal.Offer_Field_API_Name; // Replace with actual API name
    const offerMap = await prisma.offerMap.findUnique({ where: { zohoValue: zOffer } });
    
    await prisma.deal.upsert({
      where: { zohoId: zDeal.id },
      update: {
        amount: zDeal.Amount,
        ownerId: zDeal.Owner.id,
        offerType: offerMap?.offerType || null, // Backfill handles nulls later
      },
      create: {
        zohoId: zDeal.id,
        name: zDeal.Deal_Name,
        amount: zDeal.Amount,
        ownerId: zDeal.Owner.id,
        offerType: offerMap?.offerType || null,
      },
    });

    // 4. Handle Stage History (StageEvent)
    // Zoho "Stage History" usually requires a separate sub-API call or related list fetch
    // This is a pseudo-implementation assuming we fetch history:
    const history = await zoho.fetchAllRecords(`Deals/${zDeal.id}/Stage_History`);
    
    for (const h of history) {
      const zStage = h.Stage;
      const stageMap = await prisma.stageMap.findUnique({ where: { zohoStageName: zStage } });
      
      // Determine owner at that time (if available in history, else fallback to deal owner)
      // Critical for attribution
      const historicalOwnerId = h.Modified_By?.id || zDeal.Owner.id; 

      // Upsert event (identify by composite key logic or unique constraints)
      const existing = await prisma.stageEvent.findFirst({
        where: { dealId: (await prisma.deal.findUnique({ where: { zohoId: zDeal.id } }))?.id, enteredAt: new Date(h.Modified_Time) }
      });

      if (!existing) {
        await prisma.stageEvent.create({
          data: {
            deal: { connect: { zohoId: zDeal.id } },
            zohoStageName: zStage,
            canonicalStage: stageMap?.canonicalStage || null,
            enteredAt: new Date(h.Modified_Time),
            ownerIdAtEvent: historicalOwnerId,
          }
        });
      }
    }
  }
}

// --- Job: Backfill Logic ---
// Run this when a mapping changes
export async function runBackfill() {
  // 1. Backfill Stages
  const unmappedEvents = await prisma.stageEvent.findMany({ where: { canonicalStage: null } });
  for (const event of unmappedEvents) {
    const map = await prisma.stageMap.findUnique({ where: { zohoStageName: event.zohoStageName } });
    if (map) {
      await prisma.stageEvent.update({
        where: { id: event.id },
        data: { canonicalStage: map.canonicalStage },
      });
    }
  }

  // 2. Backfill Offers (Logic similar to above)
}

// --- Job: Link Appointments ---
export async function linkAppointments() {
  // Fetch unlinked appointments
  const unlinked = await prisma.appointment.findMany({ where: { dealId: null } });
  
  for (const appt of unlinked) {
    // Strategy: Look for deal with same Contact/Lead and open status around scheduled time
    // Implementation depends heavily on Zoho data structure (e.g. Related_To field)
  }
}