import React, { useState } from 'react';
import { Transaction, TransactionType } from '../types';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);

    if (!description.trim() || isNaN(numericAmount) || numericAmount <= 0 || !category.trim()) {
      setError('Por favor, preencha todos os campos com valores válidos.');
      return;
    }
    
    setError('');

    const transactionData: Omit<Transaction, 'id'|'date'> = {
      description,
      amount: numericAmount,
      type,
      category,
      status: 'paid', // Default status
    };

    if (type === TransactionType.EXPENSE && dueDate) {
        transactionData.dueDate = new Date(dueDate).toISOString();
        transactionData.status = 'pending';
    } else if(type === TransactionType.INCOME){
      transactionData.status = 'paid';
    }


    onAddTransaction(transactionData);
    setDescription('');
    setAmount('');
    setCategory('');
    setDueDate('');
    setType(TransactionType.EXPENSE);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-slate-700">Descrição</label>
        <input
          type="text"
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Salário, Aluguel"
          className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        />
      </div>
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-slate-700">Valor</label>
        <input
          type="number"
          id="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          step="0.01"
          className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        />
      </div>
       <div>
        <label htmlFor="category" className="block text-sm font-medium text-slate-700">Categoria</label>
        <input
          type="text"
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Ex: Moradia, Lazer"
          className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        />
      </div>
       <fieldset>
        <legend className="text-sm font-medium text-slate-700">Tipo</legend>
        <div className="mt-2 flex space-x-4">
          <div className="flex items-center">
            <input id="income" name="transaction-type" type="radio" value={TransactionType.INCOME} checked={type === TransactionType.INCOME} onChange={() => setType(TransactionType.INCOME)} className="focus:ring-green-500 h-4 w-4 text-green-600 border-gray-300" />
            <label htmlFor="income" className="ml-2 block text-sm text-slate-900">Entrada</label>
          </div>
          <div className="flex items-center">
            <input id="expense" name="transaction-type" type="radio" value={TransactionType.EXPENSE} checked={type === TransactionType.EXPENSE} onChange={() => setType(TransactionType.EXPENSE)} className="focus:ring-red-500 h-4 w-4 text-red-600 border-gray-300" />
            <label htmlFor="expense" className="ml-2 block text-sm text-slate-900">Saída</label>
          </div>
        </div>
      </fieldset>

      {type === TransactionType.EXPENSE && (
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-slate-700">Data de Vencimento (Opcional)</label>
          <input
            type="date"
            id="dueDate"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
          />
        </div>
      )}

       {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="w-full bg-sky-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors duration-200">
        Adicionar Transação
      </button>
    </form>
  );
};

export default TransactionForm;