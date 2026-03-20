
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Info, Loader2 } from 'lucide-react';

interface AvailabilityCalendarProps {
  vendorSlug?: string;         // When provided, fetches real data from API
  bookedDates?: string[];      // Fallback static list
  selectedDate: string;
  onDateSelect: (date: string) => void;
}

const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  vendorSlug,
  bookedDates = [],
  selectedDate,
  onDateSelect,
}) => {
  const [viewDate, setViewDate] = useState(new Date());
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, string>>({});
  const [isFetching, setIsFetching] = useState(false);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth() + 1; // 1-indexed
  const monthName = viewDate.toLocaleString('default', { month: 'long' });

  // Fetch real availability whenever vendor slug or viewed month changes
  useEffect(() => {
    if (!vendorSlug) return;
    setIsFetching(true);
    fetch(`/api/vendors/${encodeURIComponent(vendorSlug)}/availability?month=${month}&year=${year}`)
      .then((r) => r.ok ? r.json() : { availability: {} })
      .then((data) => setAvailabilityMap(data.availability ?? {}))
      .catch(() => setAvailabilityMap({}))
      .finally(() => setIsFetching(false));
  }, [vendorSlug, month, year]);

  const prevMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  const nextMonth = () => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalDays = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const startOffset = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();

  const isUnavailable = (dateStr: string): boolean => {
    if (vendorSlug) {
      const status = availabilityMap[dateStr];
      return status === 'booked' || status === 'blocked';
    }
    return bookedDates.includes(dateStr);
  };

  const days = [];

  for (let i = 0; i < startOffset; i++) {
    days.push(<div key={`pad-${i}`} className="h-10 md:h-12" />);
  }

  for (let day = 1; day <= totalDays; day++) {
    const dateObj = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const unavailable = isUnavailable(dateStr);
    const isSelected = selectedDate === dateStr;
    const isPast = dateObj < today;
    const isToday = dateObj.getTime() === today.getTime();

    days.push(
      <button
        key={day}
        disabled={unavailable || isPast}
        onClick={() => onDateSelect(dateStr)}
        className={`
          relative h-10 md:h-12 rounded-xl flex flex-col items-center justify-center transition-all
          ${isSelected ? 'bg-violet-600 text-white shadow-md scale-105 z-10' : ''}
          ${unavailable ? 'bg-stone-50 text-stone-300 cursor-not-allowed' : ''}
          ${isPast && !unavailable ? 'text-stone-200 cursor-not-allowed' : ''}
          ${!isSelected && !unavailable && !isPast ? 'hover:bg-violet-50 hover:text-violet-600 text-stone-700 font-medium' : ''}
          ${isToday && !isSelected ? 'border border-violet-200 text-violet-600' : ''}
        `}
      >
        <span className="text-sm">{day}</span>
        {unavailable && <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-stone-300 rounded-full" />}
        {!unavailable && !isPast && !isSelected && (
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
            {isFetching && <Loader2 size={14} className="animate-spin text-violet-400 ml-1" />}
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
          <span className="text-xs text-stone-500">Unavailable</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="text-xs text-stone-500">Available</span>
        </div>
      </div>

      <div className="mt-4 p-3 bg-blue-50 rounded-xl flex gap-2 items-start">
        <Info size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-blue-700">
          Dates are updated in real-time by the vendor. Greyed dates are blocked or already booked.
        </p>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
