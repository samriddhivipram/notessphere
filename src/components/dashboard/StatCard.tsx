'use client';
// src/components/dashboard/StatCard.tsx

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

type Trend = 'up' | 'down' | 'neutral';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: Trend;
  trendLabel?: string;
  accent?: 'mint' | 'lavender' | 'aqua' | 'yellow';
  index?: number;
}

const ACCENTS = {
  mint:     { bg: 'bg-mint-50',     text: 'text-mint-600',     glow: 'rgba(26,158,112,0.12)' },
  lavender: { bg: 'bg-lavender-50', text: 'text-lavender-600', glow: 'rgba(109,78,212,0.10)' },
  aqua:     { bg: 'bg-aqua-50',     text: 'text-aqua-600',     glow: 'rgba(60,187,214,0.10)' },
  yellow:   { bg: 'bg-yellow-50',   text: 'text-yellow-600',   glow: 'rgba(202,138,4,0.10)'  },
};

export function StatCard({ label, value, icon, trend = 'neutral', trendLabel, accent = 'mint', index = 0 }: StatCardProps) {
  const a = ACCENTS[accent];
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-mint-600' : trend === 'down' ? 'text-red-500' : 'text-muted';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.3 }}
      className="card relative overflow-hidden"
    >
      {/* Subtle glow blob */}
      <div
        className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-60"
        style={{ background: `radial-gradient(circle, ${a.glow}, transparent)` }}
      />

      {/* Icon */}
      <div className={`w-9 h-9 rounded-xl ${a.bg} ${a.text} flex items-center justify-center mb-3`}>
        {icon}
      </div>

      {/* Value */}
      <div className="text-[28px] font-bold text-primary leading-none mb-1">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>

      {/* Label */}
      <div className="text-[11px] font-medium text-muted mb-2">{label}</div>

      {/* Trend */}
      {trendLabel && (
        <div className={`flex items-center gap-1 text-[11px] font-semibold ${trendColor}`}>
          <TrendIcon size={12} />
          {trendLabel}
        </div>
      )}
    </motion.div>
  );
}
