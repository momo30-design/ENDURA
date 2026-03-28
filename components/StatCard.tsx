
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, trend, trendUp }) => {
  return (
    <div className="glass p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
      <p className="text-slate-500 text-xs font-medium uppercase tracking-widest">{label}</p>
      <div className="flex items-end justify-between mt-2">
        <h3 className="text-2xl font-bold text-white mono">{value}</h3>
        {trend && (
          <span className={`text-xs font-semibold ${trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
