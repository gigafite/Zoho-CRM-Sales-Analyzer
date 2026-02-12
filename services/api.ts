import { FilterState, KPIMetrics, LeaderboardEntry } from '../types';

// In a real app, these would call fetch('/api/kpi', ...)
// Here we stub for the UI skeleton

export const DashboardService = {
  async getMetrics(filters: FilterState): Promise<{ rangeA: KPIMetrics; rangeB: KPIMetrics | null }> {
    // Simulate API delay
    await new Promise(r => setTimeout(r, 500));
    
    // Mock Data
    const mockMetric: KPIMetrics = {
      revenue: 125000,
      cash: 98000,
      refunds: 2000,
      netCash: 96000,
      units: 45,
      callsDue: 120,
      shows: 95,
      qualifiedShows: 60,
      offersMade: 55,
      closedWon: 45,
      showRate: 0.79,
      qualifiedRate: 0.63,
      offerRate: 0.91,
      closeRate: 0.81,
      revPerCall: 1041,
      netCashPerCall: 800,
      revenuePace: 180000,
      cashPace: 140000,
      netCashPace: 138000
    };

    return {
      rangeA: mockMetric,
      rangeB: filters.compareMode ? { ...mockMetric, revenue: 110000, netCash: 85000 } : null,
    };
  },

  async getLeaderboard(filters: FilterState): Promise<LeaderboardEntry[]> {
    return [
      { closerId: '1', closerName: 'Alice Johnson', callsDue: 40, shows: 35, offers: 20, units: 15, revenue: 45000, cash: 40000, closeRate: 0.75 },
      { closerId: '2', closerName: 'Bob Smith', callsDue: 42, shows: 30, offers: 18, units: 12, revenue: 36000, cash: 30000, closeRate: 0.66 },
      { closerId: '3', closerName: 'Charlie Brown', callsDue: 38, shows: 30, offers: 17, units: 18, revenue: 44000, cash: 26000, closeRate: 1.05 }, // High due to timing?
    ];
  }
};