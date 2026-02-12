import { PrismaClient, CanonicalStage, OfferType } from '@prisma/client';
import { DateRange, KPIMetrics } from '../types';
import { differenceInBusinessDays, isSameMonth, startOfMonth, endOfMonth } from 'date-fns';

const prisma = new PrismaClient();

async function getWorkingDaysStats(range: DateRange) {
  // Use DB calendar for accuracy
  const days = await prisma.workingDaysCalendar.findMany({
    where: {
      date: { gte: range.start, lte: range.end },
      isWorkingDay: true
    }
  });
  
  // For Pace: need total working days in the month of the "end" date
  const monthStart = startOfMonth(range.end);
  const monthEnd = endOfMonth(range.end);
  
  const totalInMonth = await prisma.workingDaysCalendar.count({
    where: {
      date: { gte: monthStart, lte: monthEnd },
      isWorkingDay: true
    }
  });

  return {
    elapsed: days.length,
    totalInMonth: totalInMonth
  };
}

export async function calculateMetrics(range: DateRange, closerId: string | null, offerType: OfferType | null): Promise<KPIMetrics> {
  // Base filters
  const dealFilter = {
    ...(closerId && { ownerId: closerId }),
    ...(offerType && { offerType: offerType }),
  };

  const eventFilter = {
    ...(closerId && { ownerIdAtEvent: closerId }), // Attribute to snapshot owner
    deal: offerType ? { offerType } : undefined,
  };

  // 1. Calls Due (Source: Appointment.scheduledAt)
  const callsDue = await prisma.appointment.count({
    where: {
      scheduledAt: { gte: range.start, lte: range.end },
      ...(closerId && { ownerId: closerId }),
      deal: offerType ? { offerType } : undefined,
    }
  });

  // 2. Shows (Source: Appointment.outcome + scheduledAt)
  const shows = await prisma.appointment.count({
    where: {
      scheduledAt: { gte: range.start, lte: range.end },
      isShow: true,
      ...(closerId && { ownerId: closerId }),
      deal: offerType ? { offerType } : undefined,
    }
  });

  // 3. Qualified (Source: StageEvent QUALIFIED + enteredAt)
  // Note: Must be tied to a SHOW. This usually requires a join on the Appointment.
  // Simplified here as raw event count for skeleton.
  const qualifiedShows = await prisma.stageEvent.count({
    where: {
      enteredAt: { gte: range.start, lte: range.end },
      canonicalStage: CanonicalStage.QUALIFIED,
      ...eventFilter
    }
  });

  // 4. Offers Made
  const offersMade = await prisma.stageEvent.count({
    where: {
      enteredAt: { gte: range.start, lte: range.end },
      canonicalStage: CanonicalStage.OFFER_MADE,
      ...eventFilter
    }
  });

  // 5. Closed Won & Revenue
  const closedWonEvents = await prisma.stageEvent.findMany({
    where: {
      enteredAt: { gte: range.start, lte: range.end },
      canonicalStage: CanonicalStage.CLOSED_WON,
      ...eventFilter
    },
    include: { deal: true }
  });

  const closedWon = closedWonEvents.length;
  const revenue = closedWonEvents.reduce((sum, e) => sum + Number(e.deal.amount), 0);
  const units = closedWon; // Total units

  // 6. Cash (Source: Payment.paidAt)
  // Owner attribution for cash is tricky. Usually goes to Deal Owner or Split.
  // We assume Deal Owner for simplicity.
  const cashRecords = await prisma.payment.findMany({
    where: {
      paidAt: { gte: range.start, lte: range.end },
      deal: dealFilter,
    }
  });
  const cash = cashRecords.reduce((sum, p) => sum + Number(p.amount), 0);

  // 7. Refunds
  const refundRecords = await prisma.refund.findMany({
    where: {
      refundedAt: { gte: range.start, lte: range.end },
      deal: dealFilter,
    }
  });
  const refunds = refundRecords.reduce((sum, r) => sum + Number(r.amount), 0);
  const netCash = cash - refunds;

  // --- Calculations ---
  
  const showRate = callsDue > 0 ? shows / callsDue : 0;
  const qualifiedRate = shows > 0 ? qualifiedShows / shows : 0;
  const offerRate = qualifiedShows > 0 ? offersMade / qualifiedShows : 0;
  const closeRate = offersMade > 0 ? closedWon / offersMade : 0;
  const revPerCall = callsDue > 0 ? revenue / callsDue : 0;
  const netCashPerCall = callsDue > 0 ? netCash / callsDue : 0;

  // --- Pacing ---
  const { elapsed, totalInMonth } = await getWorkingDaysStats(range);
  const projectionFactor = elapsed > 0 ? totalInMonth / elapsed : 0;

  // Pace only makes sense if we are strictly calculating for the current month MTD
  // But strictly adhering to formula: Pace = (Metric / WorkingDaysElapsed) * WorkingDaysInMonth
  const revenuePace = revenue * projectionFactor;
  const cashPace = cash * projectionFactor;
  const netCashPace = netCash * projectionFactor;

  return {
    revenue, cash, refunds, netCash, units,
    callsDue, shows, qualifiedShows, offersMade, closedWon,
    showRate, qualifiedRate, offerRate, closeRate,
    revPerCall, netCashPerCall,
    revenuePace, cashPace, netCashPace
  };
}