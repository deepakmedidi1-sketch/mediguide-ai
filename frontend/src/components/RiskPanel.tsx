import React from 'react';
import { AlertTriangle, Award, CheckSquare, HeartPulse, Shield, ShieldAlert } from 'lucide-react';
import type { Assessment } from '../types';

interface RiskPanelProps {
  assessment: Assessment | null;
}

export const RiskPanel: React.FC<RiskPanelProps> = ({ assessment }) => {
  if (!assessment) {
    return (
      <div className="w-full md:w-80 h-full flex flex-col justify-center items-center p-6 bg-slate-900/40 border-l border-white/10 text-center text-slate-400">
        <HeartPulse className="w-10 h-10 text-slate-600 mb-3 animate-pulse" />
        <p className="text-sm">No active assessment</p>
        <p className="text-xs text-slate-500 mt-1">Start a conversation or upload a report to see live risk analysis and recommendations.</p>
      </div>
    );
  }

  const { riskLevel, confidenceScore, reasoning, recommendedActions, safetyNote, isEmergency } = assessment;

  // Style mappings based on Risk Level
  const riskStyles = {
    Low: {
      bg: 'bg-green-500/10 border-green-500/30 text-green-400',
      glow: 'glow-green',
      icon: <Shield className="w-5 h-5 text-green-400" />
    },
    Medium: {
      bg: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
      glow: '',
      icon: <AlertTriangle className="w-5 h-5 text-yellow-400" />
    },
    High: {
      bg: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
      glow: '',
      icon: <AlertTriangle className="w-5 h-5 text-orange-400" />
    },
    Emergency: {
      bg: 'bg-red-500/20 border-red-500/30 text-red-400',
      glow: 'glow-red animate-pulse',
      icon: <ShieldAlert className="w-5 h-5 text-red-400" />
    }
  }[riskLevel] || {
    bg: 'bg-slate-800 border-white/10 text-slate-300',
    glow: '',
    icon: <Shield className="w-5 h-5 text-slate-300" />
  };

  return (
    <div className="w-full md:w-80 h-full overflow-y-auto border-l border-white/10 bg-slate-900/40 flex flex-col p-5 space-y-5">
      {/* Emergency Warning Card (Override) */}
      {isEmergency && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/50 glow-red animate-pulse flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-red-200 text-sm uppercase tracking-wide">Emergency Warning</h3>
            <p className="text-xs text-red-300 leading-normal">
              These symptoms may require urgent medical attention. Please seek immediate care or contact local emergency services immediately!
            </p>
          </div>
        </div>
      )}

      {/* Risk Level Card */}
      <div className={`p-4 rounded-xl border flex items-center justify-between ${riskStyles.bg} ${riskStyles.glow}`}>
        <div className="space-y-0.5">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Risk Level</span>
          <h3 className="text-lg font-bold tracking-tight">{riskLevel} Risk</h3>
        </div>
        <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
          {riskStyles.icon}
        </div>
      </div>

      {/* Confidence Score Dial */}
      <div className="p-4 rounded-xl bg-slate-950/30 border border-white/5 flex items-center gap-4">
        <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-slate-800"
              strokeWidth="3"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={`${riskLevel === 'Emergency' ? 'text-red-500' : 'text-medical-500'} transition-all duration-1000`}
              strokeDasharray={`${confidenceScore}, 100`}
              strokeWidth="3"
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <span className="absolute text-xs font-bold text-white">{confidenceScore}%</span>
        </div>
        <div>
          <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-medical-500" />
            <span>AI Confidence Score</span>
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
            Reflects the detail and completeness of the description.
          </p>
        </div>
      </div>

      {/* Reasoning */}
      <div className="space-y-1.5">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reasoning</h4>
        <p className="text-xs text-slate-300 leading-normal p-3 rounded-lg bg-slate-950/20 border border-white/5">
          {reasoning}
        </p>
      </div>

      {/* Recommended Actions */}
      <div className="space-y-2 flex-1">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <CheckSquare className="w-4 h-4 text-medical-500" />
          <span>Recommended Actions</span>
        </h4>
        <div className="space-y-2">
          {recommendedActions.map((action, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-slate-300 leading-normal">
              <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${isEmergency ? 'bg-red-500' : 'bg-medical-500'}`} />
              <span>{action}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Safety Notice Disclaimer */}
      <div className="p-3 rounded-xl bg-slate-950/40 border border-white/5 border-l-2 border-l-blue-400">
        <div className="flex items-center gap-1.5 text-xs text-blue-400 font-bold mb-1">
          <Shield className="w-3.5 h-3.5" />
          <span>Safety Notice</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-normal">
          {safetyNote}
        </p>
      </div>
    </div>
  );
};
