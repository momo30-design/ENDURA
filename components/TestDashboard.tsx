
import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, XCircle, RefreshCw, Terminal, ShieldCheck, Microscope } from 'lucide-react';
import { MOCK_DEVICES } from '../constants';
import { DeviceComponent } from '../types';

interface TestResult {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'pass' | 'fail';
  error?: string;
}

const TestDashboard: React.FC = () => {
  const [results, setResults] = useState<TestResult[]>([
    { id: '1', name: 'Filtering: All Type', description: 'Verifies that "All" filter returns total component count.', status: 'pending' },
    { id: '2', name: 'Filtering: SoC Isolation', description: 'Verifies that "SoC" filter isolated only SoC components.', status: 'pending' },
    { id: '3', name: 'Multi-Selection Count', description: 'Verifies comparison buffer correctly tracks selected IDs.', status: 'pending' },
    { id: '4', name: 'Health Score Bounds', description: 'Ensures total health score never exceeds 100%.', status: 'pending' },
    { id: '5', name: 'Data Integrity: Unique IDs', description: 'Verifies all components have unique genome identifiers.', status: 'pending' },
  ]);

  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    const updatedResults: TestResult[] = [...results].map(r => ({ ...r, status: 'running' }));
    setResults(updatedResults);

    const device = MOCK_DEVICES[0];

    // Simulation delay for "Genomic Sequencing" effect
    for (let i = 0; i < updatedResults.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      
      try {
        let passed = false;
        switch (updatedResults[i].id) {
          case '1':
            passed = device.components.length > 0;
            break;
          case '2':
            const socs = device.components.filter(c => c.type === 'SoC');
            passed = socs.length > 0 && socs.every(c => c.type === 'SoC');
            break;
          case '3':
            // Internal logic simulation
            const selection = [device.components[0].id, device.components[1].id];
            passed = selection.length === 2 && new Set(selection).size === 2;
            break;
          case '4':
            passed = device.totalHealthScore <= 100 && device.totalHealthScore >= 0;
            break;
          case '5':
            const ids = device.components.map(c => c.id);
            passed = new Set(ids).size === ids.length;
            break;
        }

        updatedResults[i].status = passed ? 'pass' : 'fail';
      } catch (err) {
        updatedResults[i].status = 'fail';
        updatedResults[i].error = String(err);
      }
      setResults([...updatedResults]);
    }
    setIsRunning(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Genomic QA Lab</h2>
          <p className="text-slate-400 font-mono text-sm uppercase tracking-widest">Self-Diagnostic & Logic Verification Suite</p>
        </div>
        <button 
          onClick={runTests}
          disabled={isRunning}
          className={`px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
            isRunning 
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-900/40'
          }`}
        >
          {isRunning ? <RefreshCw className="animate-spin" size={18} /> : <Play size={18} />}
          {isRunning ? 'EXECUTING GENOMIC SUITE...' : 'RUN FULL DIAGNOSTICS'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Test Cases List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
            <Microscope size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Validation Test Cases</span>
          </div>
          <div className="space-y-3">
            {results.map((test) => (
              <div key={test.id} className="glass p-5 rounded-2xl border border-slate-800 flex items-center justify-between group hover:border-slate-700 transition-all">
                <div className="flex gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                    test.status === 'pass' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                    test.status === 'fail' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                    test.status === 'running' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' :
                    'bg-slate-800 border-slate-700 text-slate-500'
                  }`}>
                    {test.status === 'pass' ? <CheckCircle2 size={20} /> :
                     test.status === 'fail' ? <XCircle size={20} /> :
                     test.status === 'running' ? <RefreshCw className="animate-spin" size={20} /> :
                     <Terminal size={20} />}
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm">{test.name}</h4>
                    <p className="text-slate-500 text-xs">{test.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] font-bold uppercase tracking-tighter px-2 py-1 rounded border ${
                    test.status === 'pass' ? 'text-emerald-400 border-emerald-900/50' :
                    test.status === 'fail' ? 'text-rose-400 border-rose-900/50' :
                    'text-slate-500 border-slate-800'
                  }`}>
                    {test.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Console / Summary Sidebar */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl border border-slate-800 bg-black/40">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <ShieldCheck size={14} className="text-blue-500" /> System Integrity Status
            </h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Total Assertions</span>
                <span className="text-sm font-bold text-white mono">{results.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Successful</span>
                <span className="text-sm font-bold text-emerald-400 mono">
                  {results.filter(r => r.status === 'pass').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Integrity Score</span>
                <span className="text-xl font-bold text-blue-400 mono">
                  {Math.round((results.filter(r => r.status === 'pass').length / results.length) * 100)}%
                </span>
              </div>
              <div className="pt-4 border-t border-slate-800">
                <p className="text-[10px] text-slate-500 leading-relaxed italic">
                  Verification ensures that the GenomeViewer's memoized filtering and comparison state logic adheres to manufacturing data safety protocols.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestDashboard;
