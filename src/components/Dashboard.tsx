import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchRiskReports } from '../api';
import { RiskReport } from '../types';
import { AssetCard } from './AssetCard';
import { AssetModal } from './AssetModal';
import { useLiveAudio } from '../hooks/useLiveAudio';
import { Activity, ShieldAlert, DollarSign, Building2, Loader2, ServerCrash, Search, ArrowRight, ArrowLeft, Mic, MicOff } from 'lucide-react';

const MOCK_REPORTS: RiskReport[] = [
  {
    asset_id: "BLD-9201-ATL",
    risk_level: "High",
    discrepancy_summary: "Claimed 2018 roof replacement not found. Observed severe degradation hinting at early 2000s vintage. Zoning allows mixed-use but physical layout contradicts claims.",
    recommended_actions: ["Full structural assessment", "Pull municipal permit records", "Revise CapEx projection for immediate roof replacement"],
    estimated_capex: 450000
  },
  {
    asset_id: "APT-443B-CHI",
    risk_level: "Medium",
    discrepancy_summary: "HVAC units are 5 years older than claimed. Minor water intrusion spotted in substructure. Permitting matches current use.",
    recommended_actions: ["Schedule HVAC inspection", "Assess foundation waterproofing"],
    estimated_capex: 85000
  },
  {
    asset_id: "WHS-77A-DAL",
    risk_level: "Low",
    discrepancy_summary: "Property condition aligns with disclosures. Minor code updates needed for fire suppression system.",
    recommended_actions: ["Update fire safety compliance", "Standard preventative maintenance"],
    estimated_capex: 12000
  },
  {
    asset_id: "RET-109X-MIA",
    risk_level: "Critical",
    discrepancy_summary: "Unpermitted structural ad-ons observed. Severe foundational settling detected. Claimed seismic retrofitting is completely absent.",
    recommended_actions: ["Halt acquisition pending review", "Hire specialized structural engineering firm", "Renegotiate purchase price"],
    estimated_capex: 1250000
  },
  {
    asset_id: "IND-505-SEA",
    risk_level: "Medium",
    discrepancy_summary: "Loading docks require leveling. Electrical panels are near end-of-life despite 'recently updated' status in disclosure.",
    recommended_actions: ["Request electrical audit", "Quote loading dock leveling"],
    estimated_capex: 140000
  }
];

export function Dashboard() {
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<RiskReport | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { isConnected: isListening, connect: startListening, disconnect: stopListening, toolData } = useLiveAudio();

  useEffect(() => {
    if (toolData && toolData.length > 0) {
      setReports(toolData);
      setHasSearched(true);
    } else if (toolData && toolData.length === 0) {
      setReports(MOCK_REPORTS);
      setHasSearched(true);
    }
  }, [toolData]);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setHasSearched(true);
    setError(null);
    try {
      const data = await fetchRiskReports(searchQuery);
      if (data && data.length > 0) {
        setReports(data);
      } else {
        setReports(MOCK_REPORTS);
      }
    } catch (err) {
      console.error("Failed to load real data, using mock data", err);
      setReports(MOCK_REPORTS);
      setError("Backend connection failed. Displaying simulated data.");
    } finally {
      setLoading(false);
    }
  };

  const totalAssets = reports.length;
  const highRiskCount = reports.filter(r => r.risk_level === 'High' || r.risk_level === 'Critical').length;
  const totalCapex = reports.reduce((acc, r) => acc + (r.estimated_capex || 0), 0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  if (!hasSearched) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-indigo-500/30 flex items-center justify-center p-4">
        <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#0f172a] to-[#0f172a] pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="relative z-10 w-full max-w-3xl bg-slate-800/40 border border-slate-700/50 rounded-3xl p-8 sm:p-12 backdrop-blur-2xl shadow-2xl"
        >
          <div className="flex flex-col items-center text-center mb-10">
            <div className="p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 mb-6 shadow-inner">
              <Activity className="h-10 w-10 text-indigo-400" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold font-sans tracking-tight text-white mb-5">Due Diligence Audit</h1>
            <p className="text-slate-400 text-lg sm:text-xl font-light max-w-2xl px-4">
              Submit your audit directives to generate comprehensive risk assessments and CapEx liability reports.
            </p>
          </div>

          <form onSubmit={handleSearch} className="relative group mt-8">
            <div className="absolute top-5 left-5 pointer-events-none text-indigo-400">
              <Search className="h-6 w-6 opacity-70" />
            </div>
            <textarea
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`block w-full pl-14 pr-6 py-5 pb-20 bg-slate-900/50 border ${isListening ? 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'border-slate-700/80'} rounded-2xl text-lg text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-light leading-relaxed`}
              placeholder="e.g. Conduct a full due diligence audit on property 'prop_101'. Verify the physical state of all claimed renovations, check for unpermitted work, and flag any active liens..."
              rows={5}
              required
            />
            <div className="absolute bottom-3 right-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={toggleListening}
                className={`flex items-center justify-center p-3 rounded-xl transition-all ${isListening ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30' : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'}`}
                title={isListening ? "Stop listening" : "Start typing with voice"}
              >
                {isListening ? (
                  <MicOff className="h-5 w-5 animate-pulse" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </button>
              <button
                type="submit"
                disabled={loading || !searchQuery.trim()}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all shadow-lg shadow-indigo-500/30"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                  <>
                    <span>Run Analysis</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
            <span className="text-slate-500 font-medium tracking-wide uppercase text-xs">Suggested:</span>
            <button 
              onClick={() => setSearchQuery("Conduct a full due diligence audit on property 'prop_101'. Verify the physical state of all claimed renovations, check for unpermitted work, and flag any active liens. Generate a final risk report outlining immediate CapEx liabilities.")}
              className="text-slate-400 hover:text-indigo-300 bg-slate-800/50 border border-slate-700/50 px-4 py-2 rounded-full transition-all text-xs truncate max-w-full sm:max-w-md cursor-pointer hover:bg-slate-800"
            >
              "Conduct a full due diligence audit on property 'prop_101'..."
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-indigo-500/30">
      <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#0f172a] to-[#0f172a] pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                  <Activity className="h-6 w-6 text-indigo-400" />
                </div>
                <h1 className="text-3xl font-bold font-sans tracking-tight text-white">Due Diligence</h1>
              </div>
              <p className="text-slate-400 font-light">Real Estate Risk Analytics Dashboard</p>
            </div>
            
            <div className="flex items-center gap-4">
              {error && (
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-sm">
                  <ServerCrash className="h-4 w-4" />
                  {error}
                </div>
              )}
              
              <button
                type="button"
                onClick={toggleListening}
                className={`flex items-center justify-center p-2 rounded-xl transition-all ${isListening ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]' : 'bg-slate-800/50 text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'} border border-slate-700/50`}
                title={isListening ? "Stop listening" : "Start speaking"}
              >
                {isListening ? (
                  <MicOff className="h-4 w-4 animate-pulse" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
              
              <button
                onClick={() => setHasSearched(false)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 rounded-xl text-sm text-slate-300 transition-all backdrop-blur-md shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">New Audit</span>
              </button>
              
              <form onSubmit={handleSearch} className="relative hidden md:block">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-64 pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all backdrop-blur-md"
                  placeholder="Refine criteria..."
                />
              </form>
            </div>
          </div>

          {/* KPI Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-md"
            >
              <div className="flex items-center text-slate-400 mb-4 gap-2">
                <Building2 className="h-5 w-5" />
                <span className="font-medium tracking-wide uppercase text-sm">Assets Evaluated</span>
              </div>
              <div className="text-4xl font-semibold text-white">
                {loading ? <Loader2 className="h-8 w-8 animate-spin text-slate-500" /> : totalAssets}
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 blur-2xl rounded-full" />
              <div className="flex items-center text-slate-400 mb-4 gap-2">
                <ShieldAlert className="h-5 w-5 text-rose-400" />
                <span className="font-medium tracking-wide uppercase text-sm text-rose-400/80">High/Critical Flags</span>
              </div>
              <div className="text-4xl font-semibold text-white">
                {loading ? <Loader2 className="h-8 w-8 animate-spin text-slate-500" /> : highRiskCount}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-md"
            >
              <div className="flex items-center text-slate-400 mb-4 gap-2">
                <DollarSign className="h-5 w-5 text-emerald-400" />
                <span className="font-medium tracking-wide uppercase text-sm">Total Est. CapEx</span>
              </div>
              <div className="text-4xl font-semibold text-white">
                {loading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
                ) : (
                  <><span className="text-slate-500 font-normal mr-1">$</span>{(totalCapex / 1000000).toFixed(1)}M</>
                )}
              </div>
            </motion.div>
          </div>
        </header>

        <main>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 h-64">
              <Loader2 className="h-10 w-10 animate-spin mb-4" />
              <p className="font-light tracking-wide uppercase text-sm">Aggregating Risk Reports...</p>
            </div>
          ) : (
            <motion.div 
              className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6"
            >
              {reports.map((report, idx) => (
                <div key={report.asset_id} className="break-inside-avoid">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <AssetCard report={report} onClick={setSelectedReport} />
                  </motion.div>
                </div>
              ))}
            </motion.div>
          )}
        </main>
      </div>

      <AnimatePresence>
        {selectedReport && (
          <AssetModal report={selectedReport} onClose={() => setSelectedReport(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
