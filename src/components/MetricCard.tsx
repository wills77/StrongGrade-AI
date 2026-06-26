import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  isPositive?: boolean;
  color: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'violet';
}

export default function MetricCard({ title, value, icon: Icon, change, isPositive, color }: MetricCardProps) {
  const iconBgMap = {
    blue: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400',
    rose: 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400',
    indigo: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400',
    violet: 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400',
  };

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.12 } }}
      className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-250 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {title}
        </p>
        <div className={`p-2 rounded-lg ${iconBgMap[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      
      <div className="flex items-baseline gap-2 mt-2">
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
          {value}
        </h3>
        
        {change && (
          <span className={`text-xs font-medium ${
            isPositive 
              ? 'text-emerald-500 dark:text-emerald-400' 
              : 'text-rose-500 dark:text-rose-400'
          }`}>
            {change}
          </span>
        )}
      </div>
    </motion.div>
  );
}

