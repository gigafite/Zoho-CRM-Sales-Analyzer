import React from 'react';
import { CheckCircle, XCircle, AlertOctagon } from 'lucide-react';

const HealthCard = ({ title, value, status, suffix = '' }: any) => {
  const isGood = status === 'good';
  const isWarn = status === 'warn';
  return (
    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold text-slate-900">{value}<span className="text-base font-normal text-slate-400">{suffix}</span></p>
      </div>
      <div className={`p-3 rounded-full ${isGood ? 'bg-emerald-100 text-emerald-600' : isWarn ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'}`}>
        {isGood ? <CheckCircle size={24} /> : isWarn ? <AlertOctagon size={24} /> : <XCircle size={24} />}
      </div>
    </div>
  );
};

const DataHealth: React.FC = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Data Health</h1>
      <p className="text-slate-500 mb-8">System vitals and integration integrity status.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <HealthCard title="Unlinked Appointments" value="2.4" suffix="%" status="good" />
        <HealthCard title="Unmapped Stages" value="3" status="critical" />
        <HealthCard title="Deals missing Offer Type" value="12" status="warn" />
        <HealthCard title="Orphaned Payments" value="0" status="good" />
      </div>

      <div className="bg-slate-900 rounded-lg p-6 text-slate-300 font-mono text-sm">
        <h3 className="text-white font-bold mb-4 border-b border-slate-700 pb-2">Recent Sync Logs</h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-emerald-400">[SUCCESS]</span>
            <span>Job: DEALS_SYNC</span>
            <span className="text-slate-500">2 mins ago</span>
          </div>
          <div className="flex justify-between">
            <span className="text-emerald-400">[SUCCESS]</span>
            <span>Job: APPOINTMENTS_LINK</span>
            <span className="text-slate-500">5 mins ago</span>
          </div>
          <div className="flex justify-between">
            <span className="text-rose-400">[FAILED]</span>
            <span>Job: PAYMENTS_SYNC (API Rate Limit)</span>
            <span className="text-slate-500">15 mins ago</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataHealth;