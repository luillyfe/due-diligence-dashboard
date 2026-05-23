import { motion } from 'motion/react';
import { RiskReport } from '../types';
import { AlertTriangle, ShieldCheck, AlertCircle, TrendingDown } from 'lucide-react';

interface AssetCardProps {
  report: RiskReport;
  onClick: (report: RiskReport) => void;
}

const riskConfig = {
  Low: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', icon: ShieldCheck },
  Medium: { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', icon: AlertTriangle },
  High: { color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20', icon: TrendingDown },
  Critical: { color: 'text-rose-600', bg: 'bg-rose-600/10', border: 'border-rose-600/30', icon: AlertCircle },
};

export function AssetCard({ report, onClick }: AssetCardProps) {
  const config = riskConfig[report.risk_level] || riskConfig.High;
  const Icon = config.icon;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(report)}
      className="relative cursor-pointer rounded-2xl border border-slate-700/50 bg-slate-800/40 p-6 backdrop-blur-xl transition-all hover:border-slate-600 hover:bg-slate-800/60 hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)]"
    >
      <div className="mb-4 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Asset ID</p>
          <h3 className="text-xl font-semibold text-slate-100">{report.asset_id}</h3>
        </div>
        <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${config.bg} ${config.color} ${config.border} border shadow-inner`}>
          <Icon className="h-4 w-4" />
          {report.risk_level}
        </div>
      </div>
      
      <p className="text-slate-300 line-clamp-3 leading-relaxed font-light">
        {report.discrepancy_summary}
      </p>
      
      <div className="mt-6 border-t border-slate-700/50 pt-4 flex items-center justify-between">
        <span className="text-sm text-slate-400 font-medium">Est. CapEx</span>
        <span className="text-lg font-bold text-slate-100">
          ${report.estimated_capex.toLocaleString()}
        </span>
      </div>
    </motion.div>
  );
}
