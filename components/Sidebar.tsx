import React from 'react';
import { Mail, AlertCircle, CheckSquare, Info, ShieldAlert, Inbox, PieChart, RefreshCw, PlusCircle, Link2 } from 'lucide-react';
import { EmailCategory } from '../types';

interface SidebarProps {
  currentFilter: EmailCategory | 'All';
  setFilter: (filter: EmailCategory | 'All') => void;
  counts: Record<string, number>;
  onRefresh: () => void;
  isProcessing: boolean;
  onOpenAddModal: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentFilter, setFilter, counts, onRefresh, isProcessing, onOpenAddModal }) => {
  const navItems = [
    { label: 'All Inbox', icon: Inbox, filter: 'All', color: 'text-gray-600' },
    { label: 'Critical / Urgent', icon: ShieldAlert, filter: EmailCategory.URGENT, color: 'text-red-600' },
    { label: 'Approvals', icon: CheckSquare, filter: EmailCategory.APPROVAL_REQUIRED, color: 'text-green-600' },
    { label: 'Information', icon: Info, filter: EmailCategory.INFORMATION, color: 'text-blue-600' },
    { label: 'Low Priority', icon: Mail, filter: EmailCategory.SPAM_LOW_PRIORITY, color: 'text-gray-400' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 h-screen flex flex-col border-r border-slate-800 flex-shrink-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <PieChart size={20} />
          </div>
          MailZen AI
        </h1>
        <p className="text-xs text-slate-500 mt-2">Precision Email Assistant</p>
      </div>

      <div className="px-4 mb-4">
        <button 
          onClick={onOpenAddModal}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors shadow-lg shadow-indigo-900/30 group"
        >
          <PlusCircle size={18} className="group-hover:scale-110 transition-transform" />
          Import Email
        </button>
      </div>

      <div className="flex-1 px-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => setFilter(item.filter as any)}
            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
              currentFilter === item.filter
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                : 'hover:bg-slate-800 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-3">
              <item.icon size={18} className={currentFilter === item.filter ? 'text-white' : item.color} />
              <span className="font-medium">{item.label}</span>
            </div>
            {counts[item.filter] > 0 && (
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                currentFilter === item.filter ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {counts[item.filter]}
              </span>
            )}
          </button>
        ))}

        <div className="pt-8 px-2">
            <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Link2 size={16} /> Connected Accounts
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-700/50">
                      <span>Outlook (Local)</span>
                      <span className="text-yellow-500 font-mono">Manual</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-700/50">
                      <span>Gmail</span>
                      <span className="text-yellow-500 font-mono">Manual</span>
                  </div>
                </div>
                <div className="mt-3 text-[10px] text-slate-500 leading-tight">
                  For security, direct API access is disabled in this demo. Use "Import Email" to analyze real data.
                </div>
            </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button 
            onClick={onRefresh}
            disabled={isProcessing}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                isProcessing 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-white text-slate-900 hover:bg-slate-200 shadow-lg'
            }`}
        >
            <RefreshCw size={18} className={isProcessing ? "animate-spin" : ""} />
            {isProcessing ? 'Analyzing...' : 'Re-Analyze All'}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
