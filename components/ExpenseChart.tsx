import React from 'react';
import { Transaction } from '../types';

interface ExpenseChartProps {
  transactions: Transaction[];
}

const COLORS = ['#0ea5e9', '#10b981', '#f97316', '#ef4444', '#8b5cf6', '#ec4899', '#64748b', '#f59e0b', '#3b82f6'];

const ExpenseChart: React.FC<ExpenseChartProps> = ({ transactions }) => {
  // FIX: The initial value for `reduce` must be explicitly typed.
  // An empty object `{}` is too broad and causes TypeScript to infer `unknown`
  // for the values, leading to type errors in subsequent calculations.
  const categoryTotals = transactions.reduce<{[key: string]: number}>((acc, transaction) => {
    const { category, amount } = transaction;
    acc[category] = (acc[category] || 0) + amount;
    return acc;
  }, {});

  const totalExpense = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

  const chartData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ 
      name, 
      value,
      percentage: totalExpense > 0 ? ((value / totalExpense) * 100).toFixed(1) : "0.0"
    }))
    .sort((a, b) => b.value - a.value);

  if (chartData.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4 text-slate-700">Análise de Despesas</h2>
        <div className="text-center text-slate-500 py-8">
          <p>Nenhuma despesa para analisar.</p>
          <p>Adicione algumas despesas para ver o gráfico.</p>
        </div>
      </div>
    );
  }

  const getArcPath = (cx: number, cy: number, radius: number, startAngle: number, endAngle: number) => {
    const start = {
      x: cx + radius * Math.cos(startAngle),
      y: cy + radius * Math.sin(startAngle)
    };
    const end = {
      x: cx + radius * Math.cos(endAngle),
      y: cy + radius * Math.sin(endAngle)
    };
    const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y} L ${cx} ${cy} Z`;
  };

  let cumulativeAngle = -Math.PI / 2; // Start from the top

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-slate-700">Análise de Despesas por Categoria</h2>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8">
        <div className="relative w-48 h-48 md:w-52 md:h-52 flex-shrink-0">
          <svg viewBox="0 0 200 200" className="transform -rotate-90">
            {chartData.map((item, index) => {
              if (item.value <= 0) return null;
              const sliceAngle = (item.value / totalExpense) * 2 * Math.PI;
              const pathData = getArcPath(100, 100, 100, cumulativeAngle, cumulativeAngle + sliceAngle - 0.01); // small gap for visual separation
              cumulativeAngle += sliceAngle;
              
              const formattedAmount = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.value);

              return (
                <path
                  key={item.name}
                  d={pathData}
                  fill={COLORS[index % COLORS.length]}
                  className="transition-transform duration-200 origin-center hover:scale-105 cursor-pointer"
                >
                  <title>{`${item.name}: ${formattedAmount} (${item.percentage}%)`}</title>
                </path>
              );
            })}
          </svg>
        </div>
        <div className="w-full md:w-auto">
          <ul className="space-y-2">
            {chartData.map((item, index) => (
              <li key={item.name} className="flex items-center text-sm">
                <span
                  className="w-3.5 h-3.5 rounded-full mr-3 flex-shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></span>
                <span className="font-medium text-slate-700 flex-1 truncate pr-2">{item.name}</span>
                <span className="text-slate-500 w-24 text-right">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.value)}</span>
                <span className="font-semibold text-slate-800 w-16 text-right">{`(${item.percentage}%)`}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ExpenseChart;