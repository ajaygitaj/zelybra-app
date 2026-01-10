
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Info } from 'lucide-react';

interface AvailabilityCalendarProps {
  bookedDates?: string[];
  selectedDate: string;
  onDateSelect: (date: string) => void;
}

const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  bookedDates = [],
  selectedDate,
  onDateSelect
}) => {
  const [viewDate, setViewDate] = useState(new Date());

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleString('default', { month: 'long' });

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = [];
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfMonth(year, month);

  for (let i = 0; i < startOffset; i++) {
    days.push(<div key={`pad-${i}`} className="h-10 md:h-12" />);
  }

  for (let day = 1; day <= totalDays; day++) {
    const dateObj = new Date(year, month, day);
    const dateStr = dateObj.toISOString().split('T')[0];
    const isBooked = bookedDates.includes(dateStr);
    const isSelected = selectedDate === dateStr;
    const isPast = dateObj < today;
    const isToday = dateObj.getTime() === today.getTime();

    days.push(
      <button
        key={day}
        disabled={isBooked || isPast}
        onClick={() => onDateSelect(dateStr)}
        className={`
          relative h-10 md:h-12 rounded-xl flex flex-col items-center justify-center transition-all
          ${isSelected ? 'bg-violet-600 text-white shadow-md scale-105 z-10' : ''}
          ${isBooked ? 'bg-stone-50 text-stone-300 cursor-not-allowed' : ''}
          ${isPast && !isBooked ? 'text-stone-200 cursor-not-allowed' : ''}
          ${!isSelected && !isBooked && !isPast ? 'hover:bg-violet-50 hover:text-violet-600 text-stone-700 font-medium' : ''}
          ${isToday && !isSelected ? 'border border-violet-200 text-violet-600' : ''}
        `}
      >
        <span className="text-sm">{day}</span>
        {isBooked && <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-stone-300 rounded-full" />}
        {!isBooked && !isPast && !isSelected && (
          <div className="absolute bottom-1.5 w-1 h-1 bg-emerald-400 rounded-full opacity-50" />
        )}
      </button>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-stone-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <CalendarIcon size={18} className="text-violet-600" />
            {monthName} {year}
          </h3>
          <p className="text-xs text-stone-400 mt-0.5">Select your event date</p>
        </div>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-stone-50 border border-stone-100 transition-colors">
            <ChevronLeft size={16} className="text-stone-600" />
          </button>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-stone-50 border border-stone-100 transition-colors">
            <ChevronRight size={16} className="text-stone-600" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 mb-3">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-center text-[10px] font-medium text-stone-400 py-2">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>

      <div className="mt-6 pt-4 border-t border-stone-100 flex gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-stone-200" />
          <span className="text-xs text-stone-500">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="text-xs text-stone-500">Available</span>
        </div>
      </div>

      <div className="mt-4 p-3 bg-blue-50 rounded-xl flex gap-2 items-start">
        <Info size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-blue-700">
          Dates are updated in real-time. Premium members get priority for waitlisted dates.
        </p>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
