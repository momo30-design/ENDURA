
import React, { useState, useMemo } from 'react';
import { 
  CreditCard, Globe, Calculator, TrendingUp, Info, CheckCircle2, 
  DollarSign, Zap, Building2, Landmark, Wallet, ShieldCheck 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const REGIONAL_RATES = [
  { id: 'africa', region: 'Africa', rate: 0.20, color: '#10b981', gateway: 'Pesapal' },
  { id: 'asia', region: 'Asia', rate: 0.50, color: '#06b6d4', gateway: 'Stripe' },
  { id: 'eu', region: 'EU', rate: 1.50, color: '#3b82f6', gateway: 'Stripe / PayPal' },
  { id: 'america', region: 'America', rate: 1.80, color: '#8b5cf6', gateway: 'Stripe' },
];

const PAYMENT_METHODS = [
  { 
    id: 'stripe', 
    name: 'Stripe', 
    desc: 'Unified infrastructure for global internet economy and OEM scaling.', 
    icon: Zap, 
    tags: ['GLOBAL', 'API-FIRST'] 
  },
  { 
    id: 'paypal', 
    name: 'PayPal', 
    desc: 'Secure enterprise wallet and direct consumer-linked settlement.', 
    icon: Wallet, 
    tags: ['TRUSTED', 'MULTI-CURRENCY'] 
  },
  { 
    id: 'pesapal', 
    name: 'Pesapal', 
    desc: 'Localized clearing node optimized for African manufacturing hubs.', 
    icon: Globe, 
    tags: ['REGIONAL', 'AFRICA-HUB'] 
  },
];

const BillingDashboard: React.FC = () => {
  const [volume, setVolume] = useState<number>(100000);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('asia');
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('stripe');

  const selectedRegion = useMemo(() => 
    REGIONAL_RATES.find(r => r.id === selectedRegionId) || REGIONAL_RATES[1],
  [selectedRegionId]);

  const estimatedCost = useMemo(() => (volume * selectedRegion.rate).toLocaleString(), [volume, selectedRegion]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">ENDURA™ Subscription</h2>
          <p className="text-slate-400 font-mono text-sm uppercase tracking-widest">Global Per-Device Licensing Hub</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 size={16} /> ACTIVE PLAN: ENTERPRISE
          </div>
        </div>
      </div>

      {/* Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {REGIONAL_RATES.map((item) => (
          <div 
            key={item.id}
            onClick={() => setSelectedRegionId(item.id)}
            className={`glass p-6 rounded-2xl border transition-all cursor-pointer group relative overflow-hidden ${
              selectedRegionId === item.id ? 'border-blue-500 ring-1 ring-blue-500/50' : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            {selectedRegionId === item.id && (
              <div className="absolute top-0 right-0 p-2">
                <CheckCircle2 size={16} className="text-blue-500" />
              </div>
            )}
            <div className="flex items-center gap-3 mb-4">
              <Globe size={18} className="text-slate-500" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.region}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-white mono">${item.rate.toFixed(2)}</span>
              <span className="text-[10px] text-slate-500 font-bold">/DEVICE/MO</span>
            </div>
            <div 
              className="mt-4 h-1 w-full rounded-full bg-slate-800 overflow-hidden"
              style={{ boxShadow: `0 0 10px ${item.color}20` }}
            >
              <div className="h-full" style={{ width: '100%', backgroundColor: item.color }} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cost Estimator */}
        <div className="lg:col-span-1 glass p-8 rounded-3xl border border-slate-800 space-y-8">
          <div className="flex items-center gap-3">
            <Calculator size={20} className="text-blue-400" />
            <h3 className="text-lg font-bold text-white">Expense Estimator</h3>
          </div>
          
          <div className="space-y-4">
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Monthly Device Volume</label>
            <input 
              type="number" 
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <input 
              type="range" 
              min="1000" 
              max="1000000" 
              step="1000"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          <div className="pt-6 border-t border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-500">Selected Region</span>
              <span className="text-sm font-bold text-white uppercase">{selectedRegion.region}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-500">Rate per Unit</span>
              <span className="text-sm font-mono text-white">${selectedRegion.rate.toFixed(2)}</span>
            </div>
            <div className="p-4 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-center">
              <p className="text-[10px] text-blue-400 uppercase font-bold tracking-widest mb-1">Projected Monthly Cost</p>
              <p className="text-4xl font-bold text-white mono">${estimatedCost}</p>
            </div>
          </div>
        </div>

        {/* Financial Comparison */}
        <div className="lg:col-span-2 glass p-8 rounded-3xl border border-slate-800">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <TrendingUp size={20} className="text-emerald-400" />
              <h3 className="text-lg font-bold text-white">Global Cost Comparison</h3>
            </div>
            <div className="text-[10px] text-slate-500 uppercase font-bold flex items-center gap-2">
              <DollarSign size={12} /> Scaled at {volume.toLocaleString()} Units
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REGIONAL_RATES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                <XAxis 
                  dataKey="region" 
                  stroke="#64748b" 
                  fontSize={11} 
                  axisLine={false} 
                  tickLine={false} 
                  tickMargin={12}
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={11} 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, 'Rate']}
                />
                <Bar dataKey="rate" radius={[6, 6, 0, 0]} barSize={40}>
                  {REGIONAL_RATES.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.id === selectedRegionId ? entry.color : `${entry.color}40`} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Payment Methods Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="text-blue-500" size={24} />
            <div>
              <h3 className="text-xl font-bold text-white">Authorized Payment Gateways</h3>
              <p className="text-slate-500 text-xs uppercase tracking-widest font-mono">Verified enterprise clearing providers</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase border border-slate-800 px-3 py-1 rounded-full">
            <ShieldCheck size={12} className="text-emerald-500" /> PCI-DSS COMPLIANT HUB
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PAYMENT_METHODS.map((method) => {
            const isPesapal = method.id === 'pesapal';
            const isActive = selectedPaymentId === method.id;

            return (
              <div 
                key={method.id}
                onClick={() => setSelectedPaymentId(method.id)}
                className={`glass p-6 rounded-2xl border transition-all cursor-pointer group flex flex-col justify-between ${
                  isActive ? 'border-blue-500 bg-blue-500/5 ring-1 ring-blue-500/30' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${
                      isActive ? 'bg-blue-600/20 border-blue-500/50 text-blue-400' : 'bg-slate-900 border-slate-800 text-slate-500 group-hover:text-slate-300'
                    }`}>
                      <method.icon size={24} />
                    </div>
                    <div className="flex flex-wrap gap-1 justify-end">
                      {method.tags.map(tag => (
                        <span key={tag} className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${
                          isActive ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <h4 className="text-white font-bold text-sm mb-1">{method.name}</h4>
                  <p className="text-slate-500 text-[10px] leading-relaxed mb-4">
                    {method.desc}
                  </p>
                </div>

                {isPesapal && selectedRegion.id === 'africa' && (
                  <div className="mt-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] text-emerald-400 font-bold uppercase italic">Recommended for {selectedRegion.region} Hub</span>
                  </div>
                )}
                
                {!isPesapal && selectedRegion.id !== 'africa' && isActive && (
                  <div className="mt-2 text-[9px] text-blue-400 font-mono italic">
                    * Primary {selectedRegion.region} Settlement Node
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-6 rounded-3xl bg-blue-600/5 border border-blue-500/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-lg shadow-blue-500/10">
               <ShieldCheck size={28} />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Authorize Gateway Connection</p>
              <p className="text-slate-500 text-xs">Authorize {selectedPaymentId.toUpperCase()} to handle your global {selectedRegion.region} clearing.</p>
            </div>
          </div>
          <button className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-900/40 flex items-center gap-2 group whitespace-nowrap uppercase">
            Initialize {selectedPaymentId} Link
            <CheckCircle2 size={18} className="group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BillingDashboard;
