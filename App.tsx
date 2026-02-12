import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Settings, Activity, AlertCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Mappings from './components/Mappings';
import DataHealth from './components/DataHealth';

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
        isActive
          ? 'bg-slate-800 text-white'
          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
};

const Sidebar: React.FC = () => {
  return (
    <div className="w-64 bg-slate-900 h-screen fixed left-0 top-0 flex flex-col border-r border-slate-800">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-white tracking-tight">Sales<span className="text-blue-500">Analyzer</span></h1>
        <p className="text-xs text-slate-500 mt-1">v1.0.0 • Zoho CRM Linked</p>
      </div>
      <nav className="flex-1 py-6 space-y-1">
        <NavLink to="/" icon={<LayoutDashboard size={18} />} label="Dashboard" />
        <NavLink to="/mappings" icon={<Settings size={18} />} label="Mappings" />
        <NavLink to="/health" icon={<Activity size={18} />} label="Data Health" />
      </nav>
      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded p-3 flex items-start gap-3">
          <AlertCircle className="text-amber-400 shrink-0" size={16} />
          <div className="text-xs text-slate-400">
            <p className="font-medium text-slate-300">Sync Status</p>
            <p className="mt-1">Last sync: 12 mins ago</p>
            <p>Next sync: 48 mins</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900 pl-64">
        <Sidebar />
        <main className="min-h-screen">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/mappings" element={<Mappings />} />
            <Route path="/health" element={<DataHealth />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;