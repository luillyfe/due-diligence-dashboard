import { motion } from 'motion/react';
import { RiskReport } from '../types';
import { X, CheckCircle2, FileText, Eye, Scale, AlertOctagon, AlertTriangle, ShieldCheck, AlertCircle, TrendingDown } from 'lucide-react';
import { useEffect } from 'react';

interface AssetModalProps {
  report: RiskReport;
  onClose: () => void;
}

const riskConfig = {
  Low: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', icon: ShieldCheck },
  Medium: { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', icon: AlertTriangle },
  High: { color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20', icon: TrendingDown },
  Critical: { color: 'text-rose-600', bg: 'bg-rose-600/10', border: 'border-rose-600/30', icon: AlertCircle },
};

export function AssetModal({ report, onClose }: AssetModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  const config = riskConfig[report.risk_level] || riskConfig.High;
  const RiskIcon = config.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900/90 shadow-2xl shadow-black/80 backdrop-blur-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 p-6 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
              Asset Details <span className="text-slate-500 font-normal">|</span> <span className="font-mono text-xl">{report.asset_id}</span>
            </h2>
            <div className={`hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${config.bg} ${config.color} ${config.border} border`}>
              <RiskIcon className="h-4 w-4" />
              {report.risk_level} Risk
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* The Three-Way Match Visualizer */}
          <section>
            <h3 className="mb-4 text-lg font-semibold text-slate-200 flex items-center gap-2">
              <Scale className="h-5 w-5 text-indigo-400" />
              Three-Way Match Verification
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-800 bg-slate-800/20 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                  <FileText className="h-4 w-4" />
                  <span className="text-sm font-medium uppercase tracking-wider">Claimed</span>
                </div>
                <p className="text-slate-300 font-light text-sm">Data provided in seller disclosures and initial marketing packages.</p>
                <div className="mt-4 h-1.5 w-full bg-slate-700/50 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-500 w-full" />
                </div>
              </div>
              
              <div className="rounded-xl border border-slate-800 bg-slate-800/20 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-indigo-400 mb-2">
                  <Eye className="h-4 w-4" />
                  <span className="text-sm font-medium uppercase tracking-wider">Observed</span>
                </div>
                <p className="text-slate-300 font-light text-sm">Actual conditions verified during recent on-site physical inspection.</p>
                <div className="mt-4 h-1.5 w-full bg-slate-700/50 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 w-[85%]" />
                </div>
              </div>
              
              <div className="rounded-xl border border-rose-900/30 bg-rose-900/10 p-5 backdrop-blur-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/10 blur-2xl rounded-full" />
                <div className="flex items-center gap-2 text-rose-400 mb-2 relative">
                  <AlertOctagon className="h-4 w-4" />
                  <span className="text-sm font-medium uppercase tracking-wider">Legal/Permits</span>
                </div>
                <p className="text-slate-300 font-light text-sm relative">Verified against municipal zoning, building permits, and public tax records.</p>
                <div className="mt-4 h-1.5 w-full bg-slate-700/50 rounded-full overflow-hidden relative">
                  <div className="h-full bg-rose-500 w-[45%]" />
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* CapEx Warning */}
            <section className="flex flex-col h-full rounded-2xl border border-slate-700/50 bg-slate-800/20 p-6 backdrop-blur-sm relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-32 h-32 ${config.bg} blur-3xl rounded-full opacity-50`} />
              <h3 className={`mb-2 text-sm font-medium ${config.color} uppercase tracking-wider relative`}>
                Estimated CapEx Exposure
              </h3>
              <div className="text-4xl font-light text-slate-100 tracking-tight relative">
                <span className="text-slate-500 font-normal mr-1">$</span>
                {report.estimated_capex.toLocaleString()}
              </div>
              <p className="mt-4 text-slate-300 font-light leading-relaxed relative flex-grow">
                {report.discrepancy_summary}
              </p>
            </section>

            {/* Action Plan */}
            <section className="flex flex-col h-full">
              <h3 className="mb-4 text-lg font-semibold text-slate-200">Recommended Action Plan</h3>
              <ul className="space-y-3 flex-grow">
                {report.recommended_actions.map((action, idx) => (
                  <motion.li 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + idx * 0.1 }}
                    key={idx} 
                    className="group flex items-start gap-3 rounded-xl border border-slate-700/50 bg-slate-800/30 p-4 transition-colors hover:border-slate-600 hover:bg-slate-800/60"
                  >
                    <div className="mt-0.5 shrink-0 rounded-full bg-slate-900 p-1 border border-slate-700">
                       <CheckCircle2 className="h-4 w-4 text-emerald-400 opacity-80 group-hover:opacity-100" />
                    </div>
                    <span className="text-slate-200 font-light text-sm">{action}</span>
                  </motion.li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
