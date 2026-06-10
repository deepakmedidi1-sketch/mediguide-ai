import React from 'react';
import { Activity, RefreshCw, Shield, Info } from 'lucide-react';

interface NavbarProps {
  onNewChat: () => void;
  onShowPrivacy: () => void;
  onShowAbout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNewChat, onShowPrivacy, onShowAbout }) => {
  return (
    <header className="w-full border-b border-white/10 bg-slate-950/60 backdrop-blur-md px-6 py-4 flex items-center justify-between z-10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-medical-500/20 border border-medical-500/30 flex items-center justify-center glow-green animate-pulse">
          <Activity className="w-6 h-6 text-medical-500" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
            MediGuide <span className="text-medical-500 font-medium">AI</span>
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Responsible Health Bot</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <button
          onClick={onNewChat}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/5 hover:border-white/10 text-slate-200 transition-all active:scale-95 text-sm font-medium"
        >
          <RefreshCw className="w-4 h-4 text-medical-500" />
          <span>New Chat</span>
        </button>
        
        <button
          onClick={onShowPrivacy}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/5 hover:border-white/10 text-slate-200 transition-all active:scale-95 text-sm font-medium"
        >
          <Shield className="w-4 h-4 text-blue-400" />
          <span>Privacy & Safety</span>
        </button>
        
        <button
          onClick={onShowAbout}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-white/5 hover:border-white/10 text-slate-200 transition-all active:scale-95 text-sm font-medium"
        >
          <Info className="w-4 h-4 text-purple-400" />
          <span>About</span>
        </button>
      </div>
    </header>
  );
};
