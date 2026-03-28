
import React, { useState, useMemo } from 'react';
import { DeviceComponent, DeviceGenome } from '../types';
import { 
  Box, Layers, MapPin, Calendar, CheckCircle2, AlertTriangle, 
  Activity, X, ShieldCheck, Thermometer, Factory, Fingerprint,
  GitCompare, CheckSquare, Square, Info, Filter, TrendingUp,
  Heart
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface GenomeViewerProps {
  device: DeviceGenome;
}

const FILTER_TYPES = ['All', 'SoC', 'Battery', 'Display', 'Camera', 'Memory', 'Sensor'] as const;

// Helper to generate mock failure trend data
const generateFailureTrendData = (components: DeviceComponent[]) => {
  const types = Array.from(new Set(components.map(c => c.type)));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  
  return months.map((month, idx) => {
    const dataPoint: any = { name: month };
    types.forEach(type => {
      const baseRate = components.find(c => c.type === type)?.failureRateInBatch || 0.5;
      const fluctuation = (Math.sin(idx + types.indexOf(type)) * 0.2) + (Math.random() * 0.1);
      dataPoint[type] = Math.max(0, parseFloat((baseRate + fluctuation).toFixed(2)));
    });
    return dataPoint;
  });
};

// Helper to generate mock health trend data
const generateHealthTrendData = (components: DeviceComponent[]) => {
  const types = Array.from(new Set(components.map(c => c.type)));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  
  return months.map((month, idx) => {
    const dataPoint: any = { name: month };
    types.forEach(type => {
      // Start near 100 and slightly decay over time
      const baseHealth = components.find(c => c.type === type)?.healthScore || 95;
      const decay = idx * (1 + Math.random() * 0.5);
      dataPoint[type] = Math.max(0, parseFloat((baseHealth - decay).toFixed(1)));
    });
    return dataPoint;
  });
};

const GenomeViewer: React.FC<GenomeViewerProps> = ({ device }) => {
  const [selectedComp, setSelectedComp] = useState<DeviceComponent | null>(null);
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('All');

  const toggleComparison = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setComparisonIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const filteredComponents = useMemo(() => {
    if (activeFilter === 'All') return device.components;
    return device.components.filter(comp => comp.type === activeFilter);
  }, [device.components, activeFilter]);

  const selectedForComparison = device.components.filter(c => comparisonIds.includes(c.id));

  const failureTrendData = useMemo(() => generateFailureTrendData(device.components), [device.components]);
  const healthTrendData = useMemo(() => generateHealthTrendData(device.components), [device.components]);
  const activeComponentTypes = useMemo(() => Array.from(new Set(device.components.map(c => c.type))), [device.components]);

  const typeColors: Record<string, string> = {
    SoC: '#3b82f6',
    Battery: '#10b981',
    Display: '#f59e0b',
    Camera: '#8b5cf6',
    Memory: '#ec4899',
    Sensor: '#06b6d4'
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">{device.model}</h2>
          <p className="text-slate-400 font-mono text-sm">GENOME ID: {device.serialNumber}</p>
        </div>
        <div className="flex items-center gap-3">
          {comparisonIds.length > 0 && (
            <button 
              onClick={() => setShowComparison(true)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-900/40 animate-in fade-in slide-in-from-right-4"
            >
              <GitCompare size={16} /> COMPARE ({comparisonIds.length})
            </button>
          )}
          <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 size={14} /> CERTIFIED
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="flex flex-wrap items-center gap-2 pt-2">
        <div className="flex items-center gap-2 text-slate-500 mr-2">
          <Filter size={14} />
          <span className="text-[10px] font-bold uppercase tracking-widest">Filters</span>
        </div>
        {FILTER_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setActiveFilter(type)}
            className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all border ${
              activeFilter === type
                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20'
                : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            {type.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Layers size={16} /> Micro-Component Genealogy
              <span className="ml-2 text-[10px] text-slate-600 normal-case font-mono">({filteredComponents.length} items)</span>
            </h3>
            {comparisonIds.length > 0 && (
              <button 
                onClick={() => setComparisonIds([])}
                className="text-[10px] text-slate-500 hover:text-white uppercase font-bold tracking-tighter"
              >
                Clear Selection
              </button>
            )}
          </div>
          
          <div className="space-y-3">
            {filteredComponents.length > 0 ? (
              filteredComponents.map((comp) => {
                const isSelected = comparisonIds.includes(comp.id);
                return (
                  <div 
                    key={comp.id} 
                    onClick={() => setSelectedComp(comp)}
                    className={`glass p-4 rounded-xl border transition-all group cursor-pointer relative ${
                      isSelected ? 'border-blue-500 bg-blue-500/5' : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4">
                        <div className="relative">
                          <div 
                            onClick={(e) => toggleComparison(comp.id, e)}
                            className={`absolute -top-2 -left-2 z-10 p-1 rounded-md transition-colors ${
                              isSelected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500 hover:text-white'
                            }`}
                          >
                            {isSelected ? <CheckSquare size={14} /> : <Square size={14} />}
                          </div>
                          <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                            <Box size={20} />
                          </div>
                        </div>
                        <div>
                          <h4 className="text-white font-semibold">{comp.name}</h4>
                          <p className="text-slate-500 text-xs font-mono">{comp.id} • {comp.batchId} <span className="text-[10px] text-blue-500/80 uppercase ml-2 px-1 rounded border border-blue-900/30">{comp.type}</span></p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-bold ${comp.healthScore > 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {comp.healthScore}% HEALTH
                        </div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-tighter">B-FAIL RATE: {comp.failureRateInBatch}%</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-800/50 grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-2 text-slate-400 text-xs">
                        <MapPin size={12} className="text-slate-600" />
                        <span>{comp.origin}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400 text-xs">
                        <Layers size={12} className="text-slate-600" />
                        <span>{comp.supplier}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400 text-xs">
                        <Calendar size={12} className="text-slate-600" />
                        <span>Mfd: {comp.manufactureDate}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="glass p-12 rounded-xl border border-slate-800 flex flex-col items-center justify-center text-center space-y-4">
                <Box size={40} className="text-slate-800" />
                <p className="text-slate-500 text-sm">No components of type <span className="text-white font-bold">"{activeFilter}"</span> found for this device.</p>
                <button onClick={() => setActiveFilter('All')} className="text-blue-400 text-xs font-bold hover:underline">Reset Filters</button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
           <div className="glass p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Activity size={80} className="text-blue-500" />
             </div>
             <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Device Integrity</h3>
             <div className="flex flex-col items-center py-6">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
                    <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={364.4} strokeDashoffset={364.4 * (1 - device.totalHealthScore / 100)} className="text-blue-500 transition-all duration-1000" />
                  </svg>
                  <span className="absolute text-3xl font-bold mono text-white">{device.totalHealthScore}%</span>
                </div>
                <p className="text-slate-500 text-xs mt-4 text-center">Global health index based on component synergy and manufacturing environmental data.</p>
             </div>
           </div>

           <div className="glass p-6 rounded-2xl border border-amber-900/30 bg-amber-950/5">
             <h3 className="text-sm font-semibold text-amber-500 uppercase tracking-widest mb-4 flex items-center gap-2">
               <AlertTriangle size={16} /> Active Alerts
             </h3>
             <div className="space-y-3">
               <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                 <span className="text-amber-400 font-bold">BATT_TEMP_VAR:</span> Batch B-2024-08 shows abnormal variance in thermal calibration.
               </div>
               <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                 <span className="text-blue-400 font-bold">FW_UPDATE:</span> Optimization available for Line-B SoC bins.
               </div>
             </div>
           </div>
        </div>
      </div>

      {/* Genomic Insights Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* Failure Trends Section */}
        <div className="glass p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/30">
                <TrendingUp size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white leading-tight uppercase">Failure Vector Trends</h3>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Component Failure Probability (%)</p>
              </div>
            </div>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={failureTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '15px' }} />
                {activeComponentTypes.map((type) => (
                  <Line key={type} type="monotone" dataKey={type} stroke={typeColors[type] || '#fff'} strokeWidth={2} dot={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Health Evolution Section */}
        <div className="glass p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/30">
                <Heart size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white leading-tight uppercase">Genomic Health Evolution</h3>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Component Health History (%)</p>
              </div>
            </div>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '15px' }} />
                {activeComponentTypes.map((type) => (
                  <Line key={type} type="monotone" dataKey={type} stroke={typeColors[type] || '#fff'} strokeWidth={2} dot={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-center gap-3">
         <Info size={16} className="text-blue-400 shrink-0" />
         <p className="text-[10px] text-slate-400 leading-relaxed italic">
           These genomic insights are derived from real-time fleet telemetry. The health evolution chart monitors subtle degradation signatures that precede hardware failures, while the failure vector trends identify systemic batch-level risks across the manufacturing ecosystem.
         </p>
      </div>

      {/* Side-by-Side Comparison View */}
      {showComparison && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass w-full max-w-6xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-400 border border-blue-500/30">
                  <GitCompare size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Genomic Comparison</h3>
                  <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">Cross-component verification</p>
                </div>
              </div>
              <button onClick={() => setShowComparison(false)} className="p-2 rounded-full hover:bg-slate-800 text-slate-400 transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-8">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="py-4 px-6 text-slate-500 text-[10px] uppercase font-bold border-b border-slate-800 sticky left-0 bg-slate-950/50 backdrop-blur-md z-10 w-48">Metric</th>
                    {selectedForComparison.map(comp => (
                      <th key={comp.id} className="py-4 px-6 border-b border-slate-800 min-w-[240px]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-blue-400">
                            <Box size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{comp.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{comp.id}</p>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  <tr>
                    <td className="py-6 px-6 text-xs text-slate-400 font-medium sticky left-0 bg-slate-950/50 backdrop-blur-md z-10">Health Score</td>
                    {selectedForComparison.map(comp => (
                      <td key={comp.id} className="py-6 px-6">
                        <div className="flex items-center gap-3">
                          <span className={`text-lg font-bold mono ${comp.healthScore > 90 ? 'text-emerald-400' : 'text-amber-400'}`}>{comp.healthScore}%</span>
                          <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden min-w-[80px]">
                            <div className={`h-full ${comp.healthScore > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${comp.healthScore}%` }} />
                          </div>
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-6 px-6 text-xs text-slate-400 font-medium sticky left-0 bg-slate-950/50 backdrop-blur-md z-10">Batch Failure Rate</td>
                    {selectedForComparison.map(comp => (
                      <td key={comp.id} className="py-6 px-6">
                        <span className={`px-2 py-1 rounded border text-[10px] font-bold ${comp.failureRateInBatch > 1 ? 'border-rose-900/50 text-rose-400 bg-rose-950/20' : 'border-emerald-900/50 text-emerald-400 bg-emerald-950/20'}`}>
                          {comp.failureRateInBatch}% PROBABILITY
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-6 px-6 text-xs text-slate-400 font-medium sticky left-0 bg-slate-950/50 backdrop-blur-md z-10">Origin & Site</td>
                    {selectedForComparison.map(comp => (
                      <td key={comp.id} className="py-6 px-6">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-white text-xs">
                            <MapPin size={10} className="text-slate-500" /> {comp.origin}
                          </div>
                          <div className="flex items-center gap-2 text-slate-500 text-[10px]">
                            <Factory size={10} /> {comp.supplier}
                          </div>
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-6 px-6 text-xs text-slate-400 font-medium sticky left-0 bg-slate-950/50 backdrop-blur-md z-10">Genealogy</td>
                    {selectedForComparison.map(comp => (
                      <td key={comp.id} className="py-6 px-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-slate-500 uppercase font-bold">Batch: {comp.batchId}</span>
                          <span className="text-[10px] text-slate-500">Mfd: {comp.manufactureDate}</span>
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-6 px-6 text-xs text-slate-400 font-medium sticky left-0 bg-slate-950/50 backdrop-blur-md z-10">DNA Hash</td>
                    {selectedForComparison.map(comp => (
                      <td key={comp.id} className="py-6 px-6">
                        <code className="text-[9px] text-slate-600 bg-black/30 p-1.5 rounded break-all block max-w-[200px]">
                          E_DNA_{comp.type}_{comp.id.slice(-4)}_{comp.batchId.slice(0,2)}
                        </code>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="px-8 py-6 bg-slate-900/50 border-t border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2 text-slate-500 text-[10px]">
                <Info size={14} /> Compare mode uses baseline metrics for batch normalization.
              </div>
              <button 
                onClick={() => setShowComparison(false)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all"
              >
                DISMISS COMPARISON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Component Detail Modal (Single View) */}
      {selectedComp && !showComparison && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass w-full max-w-2xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between dna-gradient">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
                  <Box size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedComp.name}</h3>
                  <p className="text-white/70 text-xs font-mono tracking-widest uppercase">{selectedComp.type} GENOME DEEP-DIVE</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedComp(null)}
                className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="glass bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-4 flex items-center gap-2">
                      <Thermometer size={12} /> Real-time Health Index
                    </p>
                    <div className="flex items-end gap-3">
                      <span className={`text-5xl font-bold mono ${selectedComp.healthScore > 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selectedComp.healthScore}%
                      </span>
                      <span className="text-slate-500 text-sm mb-2">/ 100</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-4">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${selectedComp.healthScore > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${selectedComp.healthScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="glass bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-4 flex items-center gap-2">
                      <ShieldCheck size={12} /> Batch Probability Failure
                    </p>
                    <div className="flex items-end gap-3">
                      <span className="text-4xl font-bold mono text-white">
                        {selectedComp.failureRateInBatch}%
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2 uppercase">Derived from global fleet telemetry for batch {selectedComp.batchId}</p>
                  </div>
                </div>

                <div className="space-y-4">
                   <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                     <div className="flex items-center gap-3 text-slate-400">
                       <Fingerprint size={16} />
                       <span className="text-xs uppercase font-semibold">Unique ID</span>
                     </div>
                     <span className="text-xs font-mono text-white">{selectedComp.id}</span>
                   </div>
                   <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                     <div className="flex items-center gap-3 text-slate-400">
                       <Factory size={16} />
                       <span className="text-xs uppercase font-semibold">Origin</span>
                     </div>
                     <span className="text-xs text-white">{selectedComp.origin}</span>
                   </div>
                   <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                     <div className="flex items-center gap-3 text-slate-400">
                       <Layers size={16} />
                       <span className="text-xs uppercase font-semibold">Supplier</span>
                     </div>
                     <span className="text-xs text-white">{selectedComp.supplier}</span>
                   </div>
                   <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                     <div className="flex items-center gap-3 text-slate-400">
                       <Calendar size={16} />
                       <span className="text-xs uppercase font-semibold">Manufactured</span>
                     </div>
                     <span className="text-xs text-white">{selectedComp.manufactureDate}</span>
                   </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800">
                <p className="text-[10px] text-slate-600 uppercase font-bold mb-2">Micro-DNA Digital Signature</p>
                <div className="p-3 bg-black/40 rounded-lg font-mono text-[10px] break-all text-slate-500 leading-relaxed border border-slate-900">
                  GENO_{selectedComp.id.replace(/-/g, '')}_TOLERANCE_{Math.random().toString(36).substring(7).toUpperCase()}_HEALTH_{selectedComp.healthScore}_FAILSAFE_ACTIVE
                </div>
              </div>
            </div>

            <div className="px-8 py-6 bg-slate-900/50 border-t border-slate-800 flex justify-end">
              <button 
                onClick={() => setSelectedComp(null)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-blue-900/20"
              >
                CLOSE GENOME VIEW
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenomeViewer;
