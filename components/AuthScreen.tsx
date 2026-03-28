
import React, { useState } from 'react';
import { ShieldCheck, Globe, Lock, Loader2, Binary, ChevronRight, Mail, User, ArrowRight } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (role: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'engineer'
  });

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    
    // Simulate authentication sequence
    setTimeout(() => {
      onLogin(formData.role);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex items-center justify-center overflow-hidden">
      {/* Background DNA Decoration */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-blue-500/20 rounded-full animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-emerald-500/20 rounded-full animate-ping" />
      </div>

      <div className="w-full max-w-md px-6 relative z-10">
        <div className="text-center mb-8 animate-in fade-in slide-in-from-top-8 duration-700">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl dna-gradient shadow-2xl shadow-blue-500/20 mb-6">
            <Binary size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tighter uppercase italic">Endura<span className="text-blue-500">™</span></h1>
          <p className="text-slate-500 font-mono text-xs mt-2 tracking-[0.3em] uppercase">Genomic Production OS</p>
        </div>

        <div className="glass rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
          {/* Tab Switcher */}
          <div className="flex border-b border-slate-800">
            <button 
              onClick={() => setMode('login')}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all ${mode === 'login' ? 'text-white border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Login
            </button>
            <button 
              onClick={() => setMode('signup')}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all ${mode === 'signup' ? 'text-white border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Sign Up
            </button>
          </div>

          <div className="p-8 space-y-6">
            <form onSubmit={handleAuth} className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                    <input 
                      type="text" 
                      required
                      placeholder="John Doe" 
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Corporate Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                  <input 
                    type="email" 
                    required
                    placeholder="name@endura.io" 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••" 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>
              </div>

              {mode === 'signup' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <label className="text-[10px] text-slate-500 uppercase font-bold tracking-widest ml-1">Assigned Role</label>
                  <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                  >
                    <option value="engineer">Authorized Engineer</option>
                    <option value="oem">OEM Executive</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              )}

              <button 
                type="submit"
                disabled={isAuthenticating}
                className={`w-full py-4 mt-4 rounded-xl font-bold text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 ${
                  isAuthenticating 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'dna-gradient text-white shadow-lg shadow-blue-500/20 hover:scale-[1.01] active:scale-[0.99]'
                }`}
              >
                {isAuthenticating ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    {mode === 'login' ? 'Access Core' : 'Register Node'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-slate-600 font-bold uppercase tracking-widest pt-2">
              <button className="hover:text-blue-400 transition-colors">Forgot Password?</button>
              <button className="hover:text-blue-400 transition-colors">Contact Security</button>
            </div>
          </div>
        </div>
        
        <div className="mt-8 flex items-center justify-center gap-6 text-[10px] text-slate-700 font-bold uppercase tracking-widest">
           <div className="flex items-center gap-2"><ShieldCheck size={14} /> Encrypted v3.2</div>
           <div className="flex items-center gap-2"><Globe size={14} /> Node: Global-01</div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
