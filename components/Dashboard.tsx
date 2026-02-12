import React, { useEffect, useState } from 'react';
import { FilterState, KPIMetrics, LeaderboardEntry } from '../types';
import { DashboardService } from '../services/api';
import FilterBar from './FilterBar';
import { ArrowUp, ArrowDown, DollarSign, TrendingUp, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// --- Components ---

const MetricCard = ({ title, value, subValue, comparison, isCurrency = false, prefix = '' }: any) => {
  const isPositive = comparison > 0;
  return (
    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{title}</h3>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-slate-900">
          {prefix}{isCurrency ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value) : value}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div className="text-xs text-slate-500">
          Pace: <span className="font-medium text-slate-700">{isCurrency ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(subValue) : subValue}</span>
        </div>
        {comparison !== 0 && (
          <div className={`flex items-center text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
            {Math.abs(comparison)}%
          </div>
        )}
      </div>
    </div>
  );
};

const FunnelRow = ({ label, count, rate, comparison }: any) => (
  <div className="flex items-center py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors px-2">
    <div className="w-1/3 text-sm font-medium text-slate-700">{label}</div>
    <div className="w-1/4 text-sm font-bold text-slate-900 text-right">{count}</div>
    <div className="w-1/4 text-sm text-slate-500 text-right">
      {rate !== null ? `${(rate * 100).toFixed(1)}%` : '-'}
    </div>
    <div className="w-1/6 text-xs text-right pl-2">
      {comparison && (
        <span className={comparison > 0 ? 'text-emerald-600' : 'text-rose-600'}>
          {comparison > 0 ? '+' : ''}{comparison}%
        </span>
      )}
    </div>
  </div>
);

// --- Main Dashboard ---

const Dashboard: React.FC = () => {
  const [filters, setFilters] = useState<FilterState>({
    rangeA: { start: new Date(), end: new Date(), label: 'This Month' },
    rangeB: null,
    compareMode: true,
    closerId: null,
    offerType: null,
  });

  const [metrics, setMetrics] = useState<{ rangeA: KPIMetrics; rangeB: KPIMetrics | null } | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    // Fetch data
    DashboardService.getMetrics(filters).then(setMetrics);
    DashboardService.getLeaderboard(filters).then(setLeaderboard);
  }, [filters]);

  if (!metrics) return <div className="p-8 text-center text-slate-500">Loading analytics...</div>;

  const { rangeA, rangeB } = metrics;
  
  // Helper for delta
  const getDelta = (key: keyof KPIMetrics) => {
    if (!rangeB || !filters.compareMode) return 0;
    const a = rangeA[key] as number;
    const b = rangeB[key] as number;
    if (b === 0) return 0;
    return Math.round(((a - b) / b) * 100);
  };

  return (
    <div className="min-h-screen pb-12">
      <FilterBar filters={filters} setFilters={setFilters} />
      
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        
        {/* Executive Summary */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Revenue (MTD)" 
            value={rangeA.revenue} 
            subValue={rangeA.revenuePace} 
            comparison={getDelta('revenue')} 
            isCurrency 
          />
          <MetricCard 
            title="Net Cash (MTD)" 
            value={rangeA.netCash} 
            subValue={rangeA.netCashPace} 
            comparison={getDelta('netCash')} 
            isCurrency 
          />
           <MetricCard 
            title="Rev / Call Due" 
            value={rangeA.revPerCall} 
            subValue={rangeA.revPerCall} // Pace doesn't apply to ratios usually, just reuse or calc distinct
            comparison={getDelta('revPerCall')} 
            isCurrency 
          />
          <MetricCard 
            title="Units Closed" 
            value={rangeA.units} 
            subValue={Math.round(rangeA.units * (rangeA.revenuePace / rangeA.revenue))} // Implied pace
            comparison={getDelta('units')} 
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Funnel Overview */}
          <section className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 lg:col-span-1">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-600" />
              Funnel Efficiency
            </h2>
            <div className="border-t border-slate-100">
              <FunnelRow label="Calls Due" count={rangeA.callsDue} rate={null} comparison={getDelta('callsDue')} />
              <FunnelRow label="Shows" count={rangeA.shows} rate={rangeA.showRate} comparison={getDelta('shows')} />
              <FunnelRow label="Qualified" count={rangeA.qualifiedShows} rate={rangeA.qualifiedRate} comparison={getDelta('qualifiedShows')} />
              <FunnelRow label="Offers Made" count={rangeA.offersMade} rate={rangeA.offerRate} comparison={getDelta('offersMade')} />
              <FunnelRow label="Closed Won" count={rangeA.closedWon} rate={rangeA.closeRate} comparison={getDelta('closedWon')} />
            </div>
          </section>

          {/* Leaderboard */}
          <section className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 lg:col-span-2 flex flex-col">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              Leaderboard
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs font-semibold text-slate-500 border-b border-slate-200 uppercase tracking-wider">
                    <th className="pb-3 pl-2">Closer</th>
                    <th className="pb-3 text-right">Calls</th>
                    <th className="pb-3 text-right">Revenue</th>
                    <th className="pb-3 text-right">Cash</th>
                    <th className="pb-3 text-right">Close %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaderboard.map((row) => (
                    <tr 
                      key={row.closerId} 
                      className="group cursor-pointer hover:bg-blue-50/50 transition-colors"
                      onClick={() => setFilters({ ...filters, closerId: row.closerId })}
                    >
                      <td className="py-3 pl-2 text-sm font-medium text-slate-700 group-hover:text-blue-600">
                        {row.closerName}
                      </td>
                      <td className="py-3 text-right text-sm text-slate-600">{row.callsDue}</td>
                      <td className="py-3 text-right text-sm font-medium text-slate-900">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(row.revenue)}
                      </td>
                      <td className="py-3 text-right text-sm text-slate-600">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(row.cash)}
                      </td>
                      <td className="py-3 text-right text-sm text-slate-600">{(row.closeRate * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;