import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import TransactionList from './TransactionList';

interface CalendarViewProps {
  currentDate: Date;
  onDateChange: (newDate: Date) => void;
  transactions: Transaction[];
  onUpdateStatus: (id: string, status: 'paid' | 'pending') => void;
  onDelete: (id: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ currentDate, onDateChange, transactions, onUpdateStatus, onDelete }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const daysInMonth = useMemo(() => {
    const days = [];
    // Dias do mês anterior para preencher o início
    const startingDay = firstDayOfMonth.getDay();
    for (let i = 0; i < startingDay; i++) {
      const day = new Date(firstDayOfMonth);
      day.setDate(day.getDate() - (startingDay - i));
      days.push(day);
    }

    // Dias do mês atual
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
    }

    // Dias do próximo mês para preencher o final
    const endingDay = lastDayOfMonth.getDay();
    if (endingDay < 6) {
      for (let i = 1; i < 7 - endingDay; i++) {
          const day = new Date(lastDayOfMonth);
          day.setDate(day.getDate() + i);
          days.push(day);
      }
    }
    return days;
  }, [currentDate, firstDayOfMonth, lastDayOfMonth]);


  const pendingDates = useMemo(() => {
    const dates = new Set<string>();
    transactions.forEach(t => {
      if (t.dueDate) {
        dates.add(new Date(t.dueDate).toDateString());
      }
    });
    return dates;
  }, [transactions]);

  const selectedDayTransactions = useMemo(() => {
    if (!selectedDate) return [];
    return transactions.filter(t => t.dueDate && new Date(t.dueDate).toDateString() === selectedDate.toDateString());
  }, [selectedDate, transactions]);

  const handlePrevMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    onDateChange(newDate);
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    onDateChange(newDate);
    setSelectedDate(null);
  };
  
  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
  }

  const isSameDay = (date1: Date, date2: Date | null) => {
      if (!date2) return false;
      return date1.toDateString() === date2.toDateString();
  }

  const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <button onClick={handlePrevMonth} aria-label="Mês anterior" className="p-2 rounded-full hover:bg-slate-100 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h3 className="text-lg font-semibold text-slate-800">
          {currentDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
        </h3>
        <button onClick={handleNextMonth} aria-label="Próximo mês" className="p-2 rounded-full hover:bg-slate-100 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-sm text-slate-500 font-medium mb-2">
        {WEEKDAYS.map(day => <div key={day}>{day}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {daysInMonth.map((day, index) => {
          const isCurrentMonth = day.getMonth() === currentDate.getMonth();
          const hasPending = pendingDates.has(day.toDateString());
          const isSelected = isSameDay(day, selectedDate);
          const isToday = isSameDay(day, new Date());

          const dayClasses = `
            relative w-full aspect-square flex items-center justify-center rounded-full transition-colors cursor-pointer text-sm
            ${isCurrentMonth ? 'text-slate-700' : 'text-slate-300'}
            ${isToday && !isSelected ? 'bg-sky-100 text-sky-700 font-bold' : ''}
            ${isSelected ? 'bg-sky-600 text-white font-bold shadow-md' : 'hover:bg-slate-100'}
          `;

          return (
            <button key={index} onClick={() => handleDayClick(day)} className={dayClasses}>
              <span>{day.getDate()}</span>
              {hasPending && <span className={`absolute bottom-1.5 w-1.5 h-1.5 ${isSelected ? 'bg-white' : 'bg-amber-500'} rounded-full`}></span>}
            </button>
          );
        })}
      </div>
      
      {selectedDate && (
          <div className="mt-6">
              <h4 className="font-semibold text-slate-700 mb-3 border-b pb-2">
                  Pendências para {selectedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
              </h4>
              <TransactionList 
                transactions={selectedDayTransactions} 
                onDelete={onDelete} 
                onUpdateStatus={onUpdateStatus}
              />
          </div>
      )}
    </div>
  );
};

export default CalendarView;