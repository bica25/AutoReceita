import React from 'react';

interface HeaderProps {
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const Header: React.FC<HeaderProps> = ({ onExport, onImport }) => {
  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto max-w-4xl px-4 py-4 md:px-8 flex justify-between items-center">
        <h1 className="text-2xl md:text-3xl font-bold text-sky-600">
          Controle de Gastos Inteligente
        </h1>
        <div className="flex items-center space-x-2">
          <label htmlFor="import-file" className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 px-3 rounded-md transition-colors duration-200 flex items-center space-x-2 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span className="hidden sm:inline">Importar</span>
          </label>
          <input type="file" id="import-file" accept=".json" onChange={onImport} className="hidden" />
          
          <button onClick={onExport} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 px-3 rounded-md transition-colors duration-200 flex items-center space-x-2 text-sm">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="hidden sm:inline">Exportar</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
