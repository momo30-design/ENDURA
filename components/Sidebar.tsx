
import React from 'react';
import { Activity, Database, Cpu, ShieldAlert, Settings, Info, Microscope, CreditCard } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: string;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Genome Pulse', icon: Activity, roles: ['admin', 'oem', 'engineer'] },
    { id: 'explorer', label: 'Device Explorer', icon: Database, roles: ['admin', 'engineer'] },
    { id: 'tuning', label: 'Firmware Tuner', icon: Cpu, roles: ['admin', 'engineer'] },
    { id: 'predictive', label: 'Defect Predictor', icon: ShieldAlert, roles: ['admin', 'engineer', 'oem'] },
    { id: 'billing', label: 'Plan & Billing', icon: CreditCard, roles: ['admin', 'oem', 'engineer'] },
    { id: 'qa', label: 'Genomic QA', icon: Microscope, roles: ['admin'] },
    { id: 'settings', label: 'Global Specs', icon: Settings, roles: ['admin', 'oem', 'engineer'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="w-64 h-full glass border-r border-slate-800 flex flex-col p-4 space-y-8">
      <div className="flex items-center space-x-3 px-2">
        <div className="w-8 h-8 rounded-lg dna-gradient flex items-center justify-center font-bold text-white text-xl">
          E
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white uppercase italic">Endura</h1>
      </div>

      <nav className="flex-1 space-y-1">
        {filteredItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all ${
              activeTab === item.id 
              ? 'bg-blue-600/20 text-blue-400 border-l-4 border-blue-500' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800">
        <div className="flex items-center space-x-2 text-slate-300 mb-2">
          <Info size={16} />
          <span className="text-xs font-semibold uppercase tracking-wider">Node Status</span>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500">LINE A-01</span>
            <span className="text-emerald-400">ACTIVE</span>
          </div>
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500">GEMINI AI</span>
            <span className="text-emerald-400">READY</span>
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mt-2">
            <div className="bg-emerald-500 h-full w-[85%]"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
