
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import GenomeViewer from './components/GenomeViewer';
import TestDashboard from './components/TestDashboard';
import BillingDashboard from './components/BillingDashboard';
import AuthScreen from './components/AuthScreen';
import ErrorBoundary from './components/ErrorBoundary';
import { auth, db, onAuthStateChanged, handleFirestoreError, OperationType } from './firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, doc, getDoc, setDoc } from 'firebase/firestore';
import { MOCK_DEVICES } from './constants';
import { analyzeDeviceGenome } from './services/geminiService';
import { DeviceGenome, PredictionInsight, DeviceComponent } from './types';
import { Search, Zap, Microscope, Cpu, ShieldCheck, Loader2, Settings, CreditCard, Plus, X, Smartphone } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(true);
  const [userRole, setUserRole] = useState<string>('engineer');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [devices, setDevices] = useState<DeviceGenome[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<DeviceGenome | null>(null);
  const [insight, setInsight] = useState<PredictionInsight | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [newDevice, setNewDevice] = useState({ model: '', serialNumber: '' });

  const handleLogin = (role: string) => {
    const mockUser = {
      uid: 'mock-user-id',
      email: role === 'admin' ? 'moses.mwale26@gmail.com' : 'engineer@endura.io',
      displayName: 'Authorized Personnel'
    };
    setUser(mockUser);
    setUserRole(role);
    setIsLoggedIn(true);
  };

  // Auth Listener (Disabled for mock)
  /*
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsAuthReady(true);
      if (user) {
        if (user.email === 'moses.mwale26@gmail.com') setUserRole('admin');
        else setUserRole('engineer');
      }
    });
    return () => unsubscribe();
  }, []);
  */

  // Firestore Devices Listener
  useEffect(() => {
    if (!user) {
      setDevices([]);
      return;
    }

    const q = query(collection(db, 'devices'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const deviceList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any as DeviceGenome));
      setDevices(deviceList);
      if (deviceList.length > 0 && !selectedDevice) {
        setSelectedDevice(deviceList[0]);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'devices');
    });

    return () => unsubscribe();
  }, [user]);

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const deviceData: Partial<DeviceGenome> = {
        serialNumber: newDevice.serialNumber,
        model: newDevice.model,
        manufactureDate: new Date().toISOString().split('T')[0],
        assemblyLine: 'GLOBAL-NODE-01',
        totalHealthScore: 100,
        firmwareVersion: 'v1.0.0-STABLE',
        tuningProfile: 'GENERIC_BALANCED',
        ownerUid: user.uid,
        components: [
          { id: 'B-' + Math.random().toString(36).substr(2, 9), name: 'Battery', type: 'Battery', batchId: 'B-GEN-01', origin: 'Global', supplier: 'Generic', manufactureDate: new Date().toISOString(), healthScore: 100, failureRateInBatch: 0.01, batchFailureRate: 0.001 },
          { id: 'S-' + Math.random().toString(36).substr(2, 9), name: 'SoC', type: 'SoC', batchId: 'S-GEN-01', origin: 'Global', supplier: 'Generic', manufactureDate: new Date().toISOString(), healthScore: 100, failureRateInBatch: 0.01, batchFailureRate: 0.001 }
        ]
      };

      await setDoc(doc(db, 'devices', deviceData.serialNumber!), deviceData);
      setIsRegistering(false);
      setNewDevice({ model: '', serialNumber: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'devices');
    }
  };

  // Recharts Mock Data
  const yieldData = [
    { name: 'Mon', yield: 98.2, defect: 1.8 },
    { name: 'Tue', yield: 97.5, defect: 2.5 },
    { name: 'Wed', yield: 99.1, defect: 0.9 },
    { name: 'Thu', yield: 96.8, defect: 3.2 },
    { name: 'Fri', yield: 98.7, defect: 1.3 },
    { name: 'Sat', yield: 99.4, defect: 0.6 },
    { name: 'Sun', yield: 99.0, defect: 1.0 },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = devices.find(d => d.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) || d.model.toLowerCase().includes(searchQuery.toLowerCase()));
    if (found) {
      setSelectedDevice(found);
    }
  };

  const runGeminiAnalysis = async () => {
    if (!selectedDevice) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeDeviceGenome(selectedDevice);
      setInsight(result);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (user && selectedDevice) {
      runGeminiAnalysis();
    }
  }, [selectedDevice, user]);

  if (!isLoggedIn) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <ErrorBoundary>
      <div className="flex h-screen w-full bg-slate-950 text-slate-100 overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} userRole={userRole} />
        
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Header / Search */}
          <header className="h-16 glass border-b border-slate-800 flex items-center justify-between px-8 sticky top-0 z-50">
            <div className="flex items-center gap-4">
              <form onSubmit={handleSearch} className="relative w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="text"
                  placeholder="Query Device Serial or Model..."
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
              <button 
                onClick={() => setIsRegistering(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-lg shadow-blue-900/20"
              >
                <Plus size={16} />
                REGISTER DEVICE
              </button>
            </div>
          <div className="flex items-center space-x-6">
            {(userRole === 'admin' || userRole === 'oem' || userRole === 'engineer') && (
              <button 
                onClick={() => setActiveTab('billing')}
                className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition-all"
              >
                <CreditCard size={14} />
                MANAGE PLAN
              </button>
            )}
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{userRole} Session Active</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
              <ShieldCheck size={18} className="text-blue-400" />
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard label="Total Manufactured" value={devices.length.toLocaleString()} trend="+100%" trendUp />
                <StatCard label="Active Alerts" value="0" trend="0%" trendUp />
                <StatCard label="Avg Genomic Health" value="100%" trend="0%" trendUp />
                <StatCard label="Batches Analyzed" value="1" trend="+1" trendUp />
                {(userRole === 'admin' || userRole === 'oem' || userRole === 'engineer') && (
                  <div 
                    onClick={() => setActiveTab('billing')}
                    className="glass p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 cursor-pointer hover:bg-emerald-500/10 transition-all flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Plan Status</span>
                      <CreditCard size={14} className="text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-xl font-bold text-white">Enterprise</p>
                      <p className="text-[10px] text-slate-500 uppercase mt-1">Manage Billing →</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass p-6 rounded-2xl border border-slate-800">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Yield & Reliability Vector</h3>
                    <select className="bg-slate-900 text-xs border border-slate-800 rounded px-2 py-1 outline-none text-slate-400">
                      <option>Last 7 Days</option>
                      <option>Last 30 Days</option>
                    </select>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={yieldData}>
                        <defs>
                          <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} domain={[95, 100]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                          itemStyle={{ fontSize: '12px' }}
                        />
                        <Area type="monotone" dataKey="yield" stroke="#10b981" fillOpacity={1} fill="url(#colorYield)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass p-6 rounded-2xl border border-slate-800 flex flex-col">
                  <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Global Device Registry</h3>
                  <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2">
                    {devices.map(device => (
                      <div 
                        key={device.serialNumber} 
                        onClick={() => setSelectedDevice(device)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                          selectedDevice?.serialNumber === device.serialNumber 
                          ? 'bg-blue-600/20 border-blue-500/50' 
                          : 'bg-slate-900/50 border-slate-800/50 hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <p className="text-white text-sm font-bold">{device.model}</p>
                          <p className="text-slate-500 text-[10px] uppercase">{device.serialNumber}</p>
                        </div>
                        <Smartphone size={16} className={selectedDevice?.serialNumber === device.serialNumber ? 'text-blue-400' : 'text-slate-600'} />
                      </div>
                    ))}
                    {devices.length === 0 && (
                      <p className="text-xs text-slate-600 text-center py-8 italic">No devices registered in global node.</p>
                    )}
                  </div>
                  <button 
                    onClick={() => setIsRegistering(true)}
                    className="mt-6 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
                  >
                    REGISTER NEW PHONE
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Register Modal */}
          {isRegistering && (
            <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-6">
              <div className="glass w-full max-w-md p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white uppercase tracking-tight">Register Phone Genome</h3>
                  <button onClick={() => setIsRegistering(false)} className="text-slate-500 hover:text-white transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleRegisterDevice} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Phone Model</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. iPhone 15 Pro, Galaxy S24" 
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      value={newDevice.model}
                      onChange={(e) => setNewDevice({...newDevice, model: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Serial Number / IMEI</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Unique Identifier" 
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      value={newDevice.serialNumber}
                      onChange={(e) => setNewDevice({...newDevice, serialNumber: e.target.value})}
                    />
                  </div>
                  <button 
                    type="submit"
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-900/40"
                  >
                    Initialize Genome Sequence
                  </button>
                </form>
              </div>
            </div>
          )}

          {(activeTab === 'explorer' || activeTab === 'predictive' || activeTab === 'tuning') && selectedDevice && (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
              
              <div className="flex flex-col xl:flex-row gap-8">
                <div className="flex-1">
                  <GenomeViewer device={selectedDevice} />
                </div>

                {/* AI Predictive Insight Column */}
                <div className="w-full xl:w-96 shrink-0 space-y-6">
                  <div className="glass p-6 rounded-2xl border-2 border-blue-500/20 bg-blue-600/[0.02] relative">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <Zap className="text-blue-500" size={20} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white leading-tight uppercase">AI Genomic Forecast</h3>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Powered by Gemini Pro</p>
                      </div>
                    </div>

                    {isAnalyzing ? (
                      <div className="flex flex-col items-center py-12 space-y-4">
                        <Loader2 className="animate-spin text-blue-500" size={32} />
                        <p className="text-xs text-slate-400 animate-pulse italic">Sequencing device logs and batch patterns...</p>
                      </div>
                    ) : insight ? (
                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between items-end mb-1">
                            <span className="text-xs text-slate-400 uppercase">Defect Probability</span>
                            <span className="text-xl font-bold text-white mono">{insight.probability}%</span>
                          </div>
                          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-1000 ${insight.probability > 10 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              style={{ width: `${insight.probability}%` }}
                            />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex gap-3">
                            <div className="shrink-0 mt-1"><Microscope size={14} className="text-blue-400" /></div>
                            <div>
                              <p className="text-[10px] text-slate-500 uppercase font-bold">Critical Component</p>
                              <p className="text-xs text-white leading-relaxed">{insight.criticalComponent}</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <div className="shrink-0 mt-1"><Zap size={14} className="text-amber-400" /></div>
                            <div>
                              <p className="text-[10px] text-slate-500 uppercase font-bold">Est. Life Remaining</p>
                              <p className="text-xs text-white leading-relaxed">{insight.timeToFailure}</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <div className="shrink-0 mt-1"><Cpu size={14} className="text-emerald-400" /></div>
                            <div>
                              <p className="text-[10px] text-slate-500 uppercase font-bold">Firmware Tuning</p>
                              <code className="text-[10px] bg-slate-900 p-1 rounded border border-slate-800 text-emerald-400 block mt-1">
                                {insight.firmwareAdjustment}
                              </code>
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={runGeminiAnalysis}
                          className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                        >
                          REFRESH ANALYTICS
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <div className="glass p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Batch Performance Cluster</h3>
                    <div className="h-40">
                       <ResponsiveContainer width="100%" height="100%">
                         <LineChart data={yieldData}>
                            <Line type="monotone" dataKey="defect" stroke="#f43f5e" strokeWidth={2} dot={false} />
                            <Tooltip contentStyle={{ display: 'none' }} />
                         </LineChart>
                       </ResponsiveContainer>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2 text-center uppercase">Batch D-X11 Temporal Defect Vector</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'billing' && <BillingDashboard />}
          
          {activeTab === 'qa' && <TestDashboard />}

          {activeTab === 'settings' && (
            <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
               <Settings className="text-slate-700" size={48} />
               <div>
                  <h2 className="text-xl font-bold">Manufacturing Configuration</h2>
                  <p className="text-slate-500 text-sm">Define global component thresholds and supplier tolerances.</p>
               </div>
               <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
                  <div className="glass p-4 rounded-xl border border-slate-800 text-left">
                     <p className="text-[10px] text-slate-500 uppercase">API Key Status</p>
                     <p className="text-emerald-400 font-bold">CONNECTED</p>
                  </div>
                  <div className="glass p-4 rounded-xl border border-slate-800 text-left">
                     <p className="text-[10px] text-slate-500 uppercase">Region</p>
                     <p className="text-white font-bold">GLOBAL-ADMIN</p>
                  </div>
               </div>
               <button 
                onClick={() => {
                  setIsLoggedIn(false);
                  setUser(null);
                }}
                className="mt-8 px-6 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold uppercase hover:bg-rose-500/20 transition-all"
               >
                 Terminate Session
               </button>
            </div>
          )}
        </div>
      </main>
    </div>
    </ErrorBoundary>
  );
};

export default App;
