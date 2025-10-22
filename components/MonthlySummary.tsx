import React, { useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface MonthlySummaryProps {
  currentMonthTransactions: Transaction[];
  previousMonthTransactions: Transaction[];
  selectedMonth: Date;
}

const ComparisonBadge: React.FC<{ current: number; previous: number; trend: 'up-is-good' | 'down-is-good' }> = ({ current, previous, trend }) => {
    if (previous === 0 && current > 0) {
        const trendIsGood = trend === 'up-is-good';
        return (
            <span className={`flex items-center text-xs font-medium ${trendIsGood ? 'text-green-600' : 'text-red-600'}`}>
                ▲ Novo
            </span>
        );
    }
    if (previous === 0) {
        return <span className="text-xs font-medium text-slate-500">—</span>;
    }

    const change = ((current - previous) / previous) * 100;

    if (Math.abs(change) < 0.1) {
        return <span className="text-xs font-medium text-slate-500">~0%</span>;
    }

    const isGood = trend === 'up-is-good' ? change >= 0 : change < 0;
    const colorClass = isGood ? 'text-green-600' : 'text-red-600';
    const icon = change >= 0 ? '▲' : '▼';

    return (
        <span className={`flex items-center text-xs font-medium ${colorClass}`}>
            {icon} {Math.abs(change).toFixed(0)}%
            <span className="text-slate-400 font-normal ml-1 hidden sm:inline">vs. Mês Ant.</span>
        </span>
    );
};

const SummaryCard: React.FC<{ title: string; amount: number; children?: React.ReactNode; colorClass?: string }> = ({ title, amount, children, colorClass = 'text-slate-800' }) => {
  const formattedAmount = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);

  return (
    <div className="bg-slate-50 p-4 rounded-lg">
      <h3 className="text-sm font-medium text-slate-500">{title}</h3>
      <p className={`text-2xl font-semibold ${colorClass}`}>{formattedAmount}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
};

const calculateTotals = (transactions: Transaction[]) => {
    const totalIncome = transactions
        .filter(t => t.type === TransactionType.INCOME)
        .reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = transactions
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((acc, t) => acc + t.amount, 0);
    return { totalIncome, totalExpenses, balance: totalIncome - totalExpenses };
};

const MonthlySummary: React.FC<MonthlySummaryProps> = ({ currentMonthTransactions, previousMonthTransactions, selectedMonth }) => {
    const currentTotals = useMemo(() => calculateTotals(currentMonthTransactions), [currentMonthTransactions]);
    const previousTotals = useMemo(() => calculateTotals(previousMonthTransactions), [previousMonthTransactions]);
    
    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    const monthName = selectedMonth.toLocaleString('pt-BR', { month: 'long' });
    const year = selectedMonth.getFullYear();
    const capitalizedMonthName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const handleDownloadTxtReport = () => {
        const { totalIncome, totalExpenses, balance } = currentTotals;

        let reportContent = `Relatório Mensal - ${capitalizedMonthName} de ${year}\n`;
        reportContent += "======================================\n\n";
        reportContent += "Resumo:\n";
        reportContent += `  - Entradas: ${formatCurrency(totalIncome)}\n`;
        reportContent += `  - Saídas:   ${formatCurrency(totalExpenses)}\n`;
        reportContent += `  - Saldo:    ${formatCurrency(balance)}\n\n`;
        reportContent += "Transações Detalhadas:\n";
        reportContent += "------------------------\n";

        if (currentMonthTransactions.length === 0) {
            reportContent += "Nenhuma transação registrada neste mês.\n";
        } else {
            currentMonthTransactions
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .forEach(t => {
                    const date = new Date(t.date).toLocaleDateString('pt-BR');
                    const type = t.type === 'income' ? 'Entrada' : 'Saída';
                    const sign = t.type === 'income' ? '+' : '-';
                    reportContent += `${date} | ${type.padEnd(7)} | ${t.description} (${t.category}) | ${sign} ${formatCurrency(t.amount)}\n`;
                });
        }

        const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `relatorio-gastos-${monthName}-${year}.txt`;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };
    
    const handleGeneratePdfReport = () => {
        const { totalIncome, totalExpenses, balance } = currentTotals;
        // @ts-ignore - jspdf is imported via importmap, TS might not see the autoTable method.
        const doc = new jsPDF();
        
        const pageTitle = `Relatório Mensal - ${capitalizedMonthName} de ${year}`;
        doc.setFontSize(18);
        doc.text(pageTitle, 105, 20, { align: 'center' });

        doc.setFontSize(12);
        doc.text("Resumo do Mês", 14, 35);
        doc.text(`Entradas: ${formatCurrency(totalIncome)}`, 14, 42);
        doc.text(`Saídas: ${formatCurrency(totalExpenses)}`, 14, 49);
        doc.text(`Saldo: ${formatCurrency(balance)}`, 14, 56);

        const tableData = currentMonthTransactions
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .map(t => [
                new Date(t.date).toLocaleDateString('pt-BR'),
                t.type === 'income' ? 'Entrada' : 'Saída',
                t.description,
                t.category,
                formatCurrency(t.amount)
            ]);

        autoTable(doc, {
            startY: 65,
            head: [['Data', 'Tipo', 'Descrição', 'Categoria', 'Valor']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [22, 163, 74] }, // Tailwind green-600
            didDrawCell: (data) => {
                if (data.section === 'body' && data.column.index === 1) {
                    if (data.cell.raw === 'Entrada') {
                        doc.setTextColor(34, 197, 94); // green-500
                    } else if (data.cell.raw === 'Saída') {
                        doc.setTextColor(239, 68, 68); // red-500
                    }
                }
            },
        });
        
        doc.save(`relatorio-gastos-${monthName}-${year}.pdf`);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h2 className="text-xl font-semibold text-slate-700">
                    Resumo de {capitalizedMonthName}
                </h2>
                <div className="flex items-center space-x-2">
                     <button
                        onClick={handleDownloadTxtReport}
                        disabled={currentMonthTransactions.length === 0}
                        className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2 px-3 rounded-md transition-colors duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Baixar relatório em formato TXT"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="hidden sm:inline">Baixar TXT</span>
                    </button>
                    <button
                        onClick={handleGeneratePdfReport}
                        disabled={currentMonthTransactions.length === 0}
                        className="flex items-center space-x-2 bg-red-100 hover:bg-red-200 text-red-700 font-medium py-2 px-3 rounded-md transition-colors duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Gerar relatório em PDF"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                       </svg>
                        <span className="hidden sm:inline">Gerar PDF</span>
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SummaryCard title="Entradas do Mês" amount={currentTotals.totalIncome} colorClass="text-green-600">
                    <ComparisonBadge current={currentTotals.totalIncome} previous={previousTotals.totalIncome} trend="up-is-good" />
                </SummaryCard>
                <SummaryCard title="Saídas do Mês" amount={currentTotals.totalExpenses} colorClass="text-red-600">
                    <ComparisonBadge current={currentTotals.totalExpenses} previous={previousTotals.totalExpenses} trend="down-is-good" />
                </SummaryCard>
                <SummaryCard title="Saldo do Mês" amount={currentTotals.balance} colorClass={currentTotals.balance >= 0 ? 'text-sky-600' : 'text-red-600'} />
            </div>
        </div>
    );
};

export default MonthlySummary;