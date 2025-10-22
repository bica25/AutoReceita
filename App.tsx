import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, TransactionType } from './types';
import { getFinancialTip } from './services/geminiService';

import Header from './components/Header';
import Summary from './components/Summary';
import TransactionList from './components/TransactionList';
import TransactionForm from './components/TransactionForm';
import FinancialTip from './components/FinancialTip';
import ExpenseChart from './components/ExpenseChart';
import CalendarView from './components/CalendarView';
import MonthlySummary from './components/MonthlySummary';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const savedTransactions = localStorage.getItem('transactions');
    if (savedTransactions) {
      return JSON.parse(savedTransactions);
    }
    // Get next month for due dates
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    return [
      { id: '1', description: 'Salário', amount: 5000, type: TransactionType.INCOME, date: new Date().toISOString(), category: 'Salário', status: 'paid' },
      { id: '2', description: 'Aluguel', amount: 1500, type: TransactionType.EXPENSE, date: new Date().toISOString(), category: 'Moradia', status: 'pending', dueDate: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 5).toISOString() },
      { id: '3', description: 'Supermercado', amount: 400, type: TransactionType.EXPENSE, date: new Date().toISOString(), category: 'Alimentação', status: 'paid' },
      { id: '4', description: 'Conta de Luz', amount: 150, type: TransactionType.EXPENSE, date: new Date().toISOString(), category: 'Contas', status: 'pending', dueDate: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 10).toISOString() },
      { id: '5', description: 'Internet', amount: 100, type: TransactionType.EXPENSE, date: new Date().toISOString(), category: 'Contas', status: 'pending', dueDate: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 12).toISOString() },
      { id: '6', description: 'Transporte', amount: 200, type: TransactionType.EXPENSE, date: new Date().toISOString(), category: 'Transporte', status: 'paid' },
      { id: '7', description: 'Lazer', amount: 300, type: TransactionType.EXPENSE, date: new Date().toISOString(), category: 'Lazer', status: 'paid' },
    ];
  });
  
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [tip, setTip] = useState<string>('');
  const [isLoadingTip, setIsLoadingTip] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const incomeTransactions = transactions.filter((t) => t.type === TransactionType.INCOME && t.status !== 'pending');
    const allExpenseTransactions = transactions.filter((t) => t.type === TransactionType.EXPENSE && t.status !== 'pending');

    const totalIncome = incomeTransactions.reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = allExpenseTransactions.reduce((acc, t) => acc + t.amount, 0);

    return { totalIncome, totalExpenses, balance: totalIncome - totalExpenses };
  }, [transactions]);


  const { expenseTransactions, pendingExpenses, historyTransactions } = useMemo(() => {
    const allExpenseTransactions = transactions.filter((t) => t.type === TransactionType.EXPENSE);
    
    const pendingExpenses = allExpenseTransactions
      .filter((t) => t.status === 'pending')
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
      
    const historyTransactions = transactions
      .filter((t) => t.status !== 'pending')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return { expenseTransactions: allExpenseTransactions, pendingExpenses, historyTransactions };
  }, [transactions]);

  const { currentMonthTransactions, previousMonthTransactions } = useMemo(() => {
    const startOfSelectedMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    startOfSelectedMonth.setHours(0, 0, 0, 0);
    const endOfSelectedMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    endOfSelectedMonth.setHours(23, 59, 59, 999);

    const startOfPreviousMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    startOfPreviousMonth.setHours(0, 0, 0, 0);
    const endOfPreviousMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 0);
    endOfPreviousMonth.setHours(23, 59, 59, 999);

    const filterByDateRange = (trans: Transaction[], start: Date, end: Date) => {
      // Filtra apenas transações pagas para o resumo
      return trans.filter(t => {
        if (t.status === 'pending') return false;
        const tDate = new Date(t.date);
        return tDate >= start && tDate <= end;
      });
    };

    return {
      currentMonthTransactions: filterByDateRange(transactions, startOfSelectedMonth, endOfSelectedMonth),
      previousMonthTransactions: filterByDateRange(transactions, startOfPreviousMonth, endOfPreviousMonth),
    };
  }, [transactions, currentMonth]);

  const addTransaction = (transaction: Omit<Transaction, 'id' | 'date'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };
  
  const updateTransactionStatus = (id: string, status: 'paid' | 'pending') => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status, date: new Date().toISOString() } : t));
  };


  const handleGetTip = async () => {
    setIsLoadingTip(true);
    setTip('');
    const fetchedTip = await getFinancialTip(totalIncome, totalExpenses);
    setTip(fetchedTip);
    setIsLoadingTip(false);
  };
  
  useEffect(() => {
    handleGetTip();
  // eslint-disable--next-line react-hooks/exhaustive-deps
  }, []);

  const handleExport = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    link.download = `controle-de-gastos-${today}.json`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error('O conteúdo do arquivo não é uma string.');
        }
        const importedTransactions = JSON.parse(text);

        if (!Array.isArray(importedTransactions) || (importedTransactions.length > 0 && typeof importedTransactions[0].id === 'undefined')) {
          throw new Error('Formato de arquivo inválido.');
        }

        if (window.confirm('Isso substituirá todos os seus dados atuais. Deseja continuar?')) {
          setTransactions(importedTransactions as Transaction[]);
        }
      } catch (error) {
        console.error('Erro ao importar arquivo:', error);
        alert('Erro ao importar o arquivo. Verifique se o formato é JSON válido e corresponde à estrutura de dados esperada.');
      } finally {
        event.target.value = '';
      }
    };
    reader.onerror = () => {
        alert('Falha ao ler o arquivo.');
        event.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header onExport={handleExport} onImport={handleImport} />
      <main className="container mx-auto p-4 md:p-8 max-w-4xl">
        <Summary totalIncome={totalIncome} totalExpenses={totalExpenses} balance={balance} />
        
        <div className="mt-8">
           <MonthlySummary
            currentMonthTransactions={currentMonthTransactions}
            previousMonthTransactions={previousMonthTransactions}
            selectedMonth={currentMonth}
          />
        </div>

        <div className="mt-8">
          <ExpenseChart transactions={expenseTransactions} />
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4 text-slate-700">Calendário de Pendências</h2>
              <CalendarView
                currentDate={currentMonth}
                onDateChange={setCurrentMonth}
                transactions={pendingExpenses} 
                onUpdateStatus={updateTransactionStatus} 
                onDelete={deleteTransaction} 
              />
            </div>
            
            <h2 className="text-2xl font-semibold mb-4 text-slate-700">Histórico de Transações</h2>
            <TransactionList transactions={historyTransactions} onDelete={deleteTransaction} />
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-slate-700">Adicionar</h2>
            <TransactionForm onAddTransaction={addTransaction} />
            <div className="mt-8">
               <FinancialTip tip={tip} isLoading={isLoadingTip} onGetNewTip={handleGetTip} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;