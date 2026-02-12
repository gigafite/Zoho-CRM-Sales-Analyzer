import React, { useState } from 'react';
import { CanonicalStage, OfferType } from '../types';
import { Save, AlertTriangle } from 'lucide-react';

// Stub Data
const MOCK_STAGE_MAPS = [
  { id: '1', zohoValue: 'Deal Won', canonicalValue: CanonicalStage.CLOSED_WON },
  { id: '2', zohoValue: 'Lost to Competitor', canonicalValue: CanonicalStage.CLOSED_LOST },
  { id: '3', zohoValue: 'Initial Contact', canonicalValue: null }, // Unmapped
];

const Mappings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stages' | 'offers'>('stages');
  const [maps, setMaps] = useState(MOCK_STAGE_MAPS);

  const handleStageChange = (id: string, newVal: string) => {
    setMaps(maps.map(m => m.id === id ? { ...m, canonicalValue: newVal as CanonicalStage } : m));
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Configuration</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center gap-2">
          <Save size={18} />
          Save & Backfill
        </button>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button 
            className={`px-6 py-3 text-sm font-medium ${activeTab === 'stages' ? 'bg-slate-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
            onClick={() => setActiveTab('stages')}
          >
            Stage Mappings
          </button>
          <button 
            className={`px-6 py-3 text-sm font-medium ${activeTab === 'offers' ? 'bg-slate-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
            onClick={() => setActiveTab('offers')}
          >
            Offer Types
          </button>
        </div>

        <div className="p-6">
          <div className="bg-amber-50 border border-amber-200 rounded p-4 mb-6 flex items-start gap-3">
            <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
            <div className="text-sm text-amber-800">
              <p className="font-bold">Important</p>
              <p>Changing mappings will trigger a historical backfill job. This may take several minutes to reflect in the dashboard.</p>
            </div>
          </div>

          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="pb-3">Zoho Raw Value</th>
                <th className="pb-3">Canonical Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {maps.map(m => (
                <tr key={m.id}>
                  <td className="py-3 text-sm font-medium text-slate-800">{m.zohoValue}</td>
                  <td className="py-3">
                    <select 
                      className={`w-full max-w-xs p-2 rounded border text-sm ${!m.canonicalValue ? 'border-red-300 bg-red-50 text-red-700' : 'border-slate-300'}`}
                      value={m.canonicalValue || ''}
                      onChange={(e) => handleStageChange(m.id, e.target.value)}
                    >
                      <option value="">-- Select Mapping --</option>
                      {Object.values(CanonicalStage).map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Mappings;