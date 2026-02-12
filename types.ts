// Enums must match Prisma Schema
export enum CanonicalStage {
  CALL_BOOKED = 'CALL_BOOKED',
  NO_SHOW = 'NO_SHOW',
  RESCHEDULED = 'RESCHEDULED',
  SHOWED = 'SHOWED',
  QUALIFIED = 'QUALIFIED',
  UNQUALIFIED = 'UNQUALIFIED',
  OFFER_MADE = 'OFFER_MADE',
  CLOSED_WON = 'CLOSED_WON',
  CLOSED_LOST = 'CLOSED_LOST',
  REFUND_ISSUED = 'REFUND_ISSUED',
}

export enum OfferType {
  PIF = 'PIF',
  TWO_PAY = 'TWO_PAY',
  THREE_PAY = 'THREE_PAY',
  TWELVE_PAY = 'TWELVE_PAY',
  MTM = 'MTM',
  OTHER = 'OTHER',
}

export interface DateRange {
  start: Date;
  end: Date;
  label: string;
}

export interface FilterState {
  rangeA: DateRange;
  rangeB: DateRange | null;
  compareMode: boolean;
  closerId: string | null;
  offerType: OfferType | null;
}

export interface KPIData {
  revenue: number;
  cash: number;
  refunds: number;
  netCash: number;
  units: number;
  callsDue: number;
  shows: number;
  qualifiedShows: number;
  offersMade: number;
  closedWon: number;
}

export interface KPIMetrics extends KPIData {
  revenuePace: number;
  cashPace: number;
  netCashPace: number;
  showRate: number;
  qualifiedRate: number;
  offerRate: number;
  closeRate: number;
  revPerCall: number;
  netCashPerCall: number;
}

export interface LeaderboardEntry {
  closerName: string;
  closerId: string;
  callsDue: number;
  shows: number;
  offers: number;
  units: number;
  revenue: number;
  cash: number;
  closeRate: number;
}

export interface Mapping {
  id: string;
  zohoValue: string;
  canonicalValue: string | null;
}