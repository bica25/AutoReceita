import React from 'react';
import { Transaction, TransactionType } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onUpdateStatus?: (id: string, status: 'paid' | 'pending') => void;
}

const TransactionItem: React.FC<{ transaction: Transaction; onDelete: (id: string) => void; onUpdateStatus?: (id: string, status: 'paid' | 'pending') => void; }> = ({ transaction, onDelete, onUpdateStatus }) => {
  const isIncome = transaction.type === TransactionType.INCOME;
  const isPending = transaction.status === 'pending';

  let amountColor = isIncome ? 'text-green-600' : 'text-red-600';
  let bgColor = isIncome ? 'bg-green-100' : 'bg-red-100';
  const sign = isIncome ? '+' : '-';
  
  if(isPending) {
    amountColor = 'text-amber-600';
    bgColor = 'bg-amber-100';
  }


  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(transaction.amount);

  return (
    <li className={`flex items-center justify-between p-4 bg-white rounded-lg shadow-md mb-3 border-l-4 ${isPending ? 'border-amber-400' : 'border-transparent'}`}>
      {/* Left side: Icon, Description, Category */}
      <div className="flex items-center space-x-4 flex-1 min-w-0">
        <div className={`p-2 rounded-full ${bgColor} flex-shrink-0`}>
          {isPending ? 
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${amountColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> :
          isIncome ? 
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${amountColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg> :
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${amountColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" /></svg>
          }
        </div>
        <div className="min-w-0">
          <p className="font-medium text-slate-800 truncate">{transaction.description}</p>
          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-medium">{transaction.category}</span>
        </div>
      </div>

       {/* Right side: Amount, Date, Actions */}
      <div className="flex items-center space-x-3 md:space-x-4 ml-4">
        <div className="text-right">
          <p className={`font-semibold whitespace-nowrap ${amountColor}`}>{sign} {formattedAmount}</p>
          {isPending && transaction.dueDate ? (
            <p className='text-xs text-amber-700 font-medium whitespace-nowrap'>
              Vence: {new Date(transaction.dueDate).toLocaleDateString('pt-BR')}
            </p>
          ) : (
            <p className="text-xs text-slate-500 whitespace-nowrap">
              {new Date(transaction.date).toLocaleDateString('pt-BR')}
            </p>
          )}
        </div>
        {isPending && onUpdateStatus ? (
          <button
            onClick={() => onUpdateStatus(transaction.id, 'paid')}
            aria-label={`Pagar ${transaction.description}`}
            className="text-green-500 hover:text-green-700 transition-colors p-1 rounded-full hover:bg-green-100 flex-shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
        ) : (
          <button
            onClick={() => onDelete(transaction.id)}
            aria-label={`Deletar ${transaction.description}`}
            className="text-slate-400 hover:text-red-600 transition-colors flex-shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
      </div>
    </li>
  );
};


const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete, onUpdateStatus }) => {
  if (transactions.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md text-center text-slate-500">
        <p>Nenhuma transação encontrada nesta categoria.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {transactions.map((transaction) => (
        <TransactionItem key={transaction.id} transaction={transaction} onDelete={onDelete} onUpdateStatus={onUpdateStatus} />
      ))}
    </ul>
  );
};

export default TransactionList;