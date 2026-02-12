import React from 'react';
import { FilterState, OfferType } from '../types';
import { Calendar, Users, Filter, RefreshCw } from 'lucide-react';

interface Props {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

const FilterBar: React.FC<Props> = ({ filters, setFilters }) => {
  return (
    <div className="bg-white border-b border-slate-200 p-4 shadow-sm sticky top-0 z-20">
      <div className="flex flex-wrap items-center gap-4">
        {/* Date Range Selector (Stubbed) */}
        <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-md border border-slate-200">
          <Calendar className="text-slate-500" size={16} />
          <select className="bg-transparent text-sm font-medium outline-none">
            <option>This Month (MTD)</option>
            <option>Last Month</option>
            <option>This Year</option>
            <option>Custom</option>
          </select>
        </div>

        {/* Compare Toggle */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={filters.compareMode}
              onChange={(e) => setFilters(prev => ({ ...prev, compareMode: e.target.checked }))}
              className="rounded text-blue-600 focus:ring-blue-500" 
            />
            <span>Compare</span>
          </label>
        </div>

        <div className="h-6 w-px bg-slate-300 mx-2" />

        {/* Closer Filter */}
        <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-md border border-slate-200 min-w-[150px]">
          <Users className="text-slate-500" size={16} />
          <select 
            className="bg-transparent text-sm font-medium outline-none w-full"
            value={filters.closerId || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, closerId: e.target.value || null }))}
          >
            <option value="">All Closers</option>
            <option value="1">Alice Johnson</option>
            <option value="2">Bob Smith</option>
          </select>
        </div>

        {/* Offer Type Filter */}
        <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-md border border-slate-200 min-w-[150px]">
          <Filter className="text-slate-500" size={16} />
          <select 
            className="bg-transparent text-sm font-medium outline-none w-full"
            value={filters.offerType || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, offerType: (e.target.value as OfferType) || null }))}
          >
            <option value="">All Offers</option>
            {Object.values(OfferType).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="flex-1" />

        <button className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors">
          <RefreshCw size={14} />
          Reset Filters
        </button>
      </div>
    </div>
  );
};

export default FilterBar;