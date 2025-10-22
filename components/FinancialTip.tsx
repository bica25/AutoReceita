import React from 'react';

interface FinancialTipProps {
  tip: string;
  isLoading: boolean;
  onGetNewTip: () => void;
}

const FinancialTip: React.FC<FinancialTipProps> = ({ tip, isLoading, onGetNewTip }) => {
  return (
    <div className="bg-sky-50 border-l-4 border-sky-400 p-4 rounded-r-lg shadow-md">
      <div className="flex">
        <div className="py-1">
          <svg className="h-6 w-6 text-sky-500 mr-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-sky-800">Dica Financeira</h3>
          {isLoading ? (
            <p className="text-sm text-slate-600 animate-pulse">Buscando uma dica para você...</p>
          ) : (
            <p className="text-sm text-slate-700 mt-1">{tip}</p>
          )}
          <button
            onClick={onGetNewTip}
            disabled={isLoading}
            className="mt-3 text-sm font-semibold text-sky-600 hover:text-sky-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Aguarde...' : 'Obter Nova Dica'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FinancialTip;
