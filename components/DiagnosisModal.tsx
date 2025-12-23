
import React from 'react';
import { Diagnosis } from '../types';

interface DiagnosisModalProps {
  diagnosis: Diagnosis | null;
  onClose: () => void;
  isLoading: boolean;
}

const DiagnosisModal: React.FC<DiagnosisModalProps> = ({ diagnosis, onClose, isLoading }) => {
  if (!diagnosis && !isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-gray-900 border border-cyan-500/50 rounded-xl max-w-2xl w-full overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.2)]">
        <div className="border-b border-gray-800 p-4 flex justify-between items-center bg-gray-900/50">
          <h2 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            System Diagnostic Report
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors text-2xl">&times;</button>
        </div>
        
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
              <p className="text-cyan-400 font-mono animate-pulse">Consulting AI Knowledge Base...</p>
            </div>
          ) : (
            <div className="prose prose-invert prose-cyan max-w-none font-sans">
               <div className="bg-cyan-500/10 border-l-4 border-cyan-500 p-4 mb-6 rounded-r">
                <p className="text-sm text-cyan-200">
                   Automated AI insights based on service telemetry and network responses.
                </p>
              </div>
              <div className="text-gray-300 whitespace-pre-line leading-relaxed">
                {diagnosis?.insight}
              </div>
              <div className="mt-8 pt-4 border-t border-gray-800 text-xs text-gray-500 flex justify-between">
                <span>Generated at: {new Date(diagnosis?.timestamp || 0).toLocaleString()}</span>
                <span>Powered by Gemini 3</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-gray-950/50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-bold transition-all"
          >
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisModal;
