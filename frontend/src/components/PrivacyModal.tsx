import React from 'react';
import { ShieldAlert, Check, X } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInitial?: boolean;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose, isInitial = false }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900/90 shadow-2xl p-6 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-medical-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>

        {!isInitial && (
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-start gap-4 mb-5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Privacy Notice & Safety Disclaimer</h2>
            <p className="text-xs text-slate-400 mt-1">Please read carefully before using MediGuide AI.</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-300 leading-relaxed mb-6">
          <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 border-l-4 border-l-amber-500">
            <h3 className="font-semibold text-white text-xs uppercase tracking-wider mb-1">Required Safety Disclaimer</h3>
            <p className="text-xs text-slate-300">
              "This assistant provides educational and preliminary health information only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider regarding medical concerns. In emergencies, seek immediate medical attention."
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-white text-xs uppercase tracking-wider">Privacy-First Architecture</h4>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-400">
              <li>No files (PDFs, blood tests, skin images) are stored permanently on our servers.</li>
              <li>Data extraction and analysis are performed in-memory, on-the-fly.</li>
              <li>All uploaded documents are purged immediately after processing.</li>
              <li>Avoid uploading documents containing highly sensitive personally identifiable information (PII) like national ID numbers or residential addresses.</li>
            </ul>
          </div>
          
          <div className="space-y-1">
            <h4 className="font-medium text-white text-xs uppercase tracking-wider">Preliminary Bounds</h4>
            <p className="text-xs text-slate-400">
              MediGuide AI is designed to explain medical terminology, summarize test reports, and describe visible features of rashes or general symptoms. It does not replace a clinician.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          {isInitial ? (
            <button
              onClick={onClose}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-medical-500 hover:bg-medical-600 active:scale-98 text-slate-950 font-bold transition-all glow-green cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>I Understand & Accept Terms</span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-all"
            >
              <span>Close</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
