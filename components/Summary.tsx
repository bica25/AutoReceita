import React from 'react';

interface SummaryProps {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

const SummaryCard: React.FC<{ title: string; amount: number; colorClass: string; icon: React.ReactNode }> = ({ title, amount, colorClass, icon }) => {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
        <div className={`p-3 rounded-full ${colorClass}`}>
            {icon}
        </div>
      <div>
        <h3 className="text-sm font-medium text-slate-500">{title}</h3>
        <p className="text-2xl font-semibold text-slate-800">{formattedAmount}</p>
      </div>
    </div>
  );
};

const Summary: React.FC<SummaryProps> = ({ totalIncome, totalExpenses, balance }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <SummaryCard
        title="Entradas"
        amount={totalIncome}
        colorClass="bg-green-100 text-green-600"
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
      />
      <SummaryCard
        title="Saídas"
        amount={totalExpenses}
        colorClass="bg-red-100 text-red-600"
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>}
      />
      <SummaryCard
        title="Saldo"
        amount={balance}
        colorClass="bg-sky-100 text-sky-600"
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 6h12l3-6H3zm0 6v6h18v-6" /></svg>}
      />
    </div>
  );
};

export default Summary;
