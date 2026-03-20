'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useVendorAvailability, useUpdateAvailability } from '@/zelybra-vendor/modules/calendar/calendar.hooks';

type DayStatus = 'available' | 'booked' | 'blocked';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function toDateStr(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function CalendarPage() {
  const today = new Date();
  const [viewDate, setViewDate] = useState({ year: today.getFullYear(), month: today.getMonth() });

  const { data: availability = {}, isLoading } = useVendorAvailability();
  const updateAvailability = useUpdateAvailability();

  function toggleDate(dateStr: string, current: DayStatus | undefined) {
    if (current === 'booked' || updateAvailability.isPending) return;
    const next: DayStatus = current === 'blocked' ? 'available' : 'blocked';
    updateAvailability.mutate({ date: dateStr, status: next });
  }

  function prevMonth() {
    setViewDate(v => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 });
  }
  function nextMonth() {
    setViewDate(v => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 });
  }

  const { year, month } = viewDate;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const thisMonthDates = cells.filter(Boolean).map(d => toDateStr(year, month, d!));
  const availableThisMonth = thisMonthDates.filter(ds => ds >= todayStr && !availability[ds]).length;
  const blockedTotal = Object.values(availability).filter(s => s === 'blocked').length;
  const bookedTotal = Object.values(availability).filter(s => s === 'booked').length;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Availability Calendar</h1>
        <p className="text-gray-500 text-sm mt-0.5">Click any date to block or unblock it. Booked dates are managed automatically.</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        {[
          { cls: 'bg-white border-gray-200', label: 'Available' },
          { cls: 'bg-red-50 border-red-200', label: 'Blocked by you' },
          { cls: 'bg-purple-100 border-purple-200', label: 'Confirmed booking' },
          { cls: 'bg-gray-50 border-gray-100', label: 'Past date' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-2">
            <div className={`w-5 h-5 rounded-md border ${l.cls}`} />
            <span className="text-xs text-gray-500">{l.label}</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-gray-100 bg-gray-50 p-3 text-center animate-pulse">
              <div className="h-6 w-10 bg-gray-200 rounded mx-auto mb-1" />
              <div className="h-3 w-24 bg-gray-200 rounded mx-auto" />
            </div>
          ))
        ) : (
          [
            { label: 'Available this month', value: availableThisMonth, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Blocked days', value: blockedTotal, color: 'text-red-600', bg: 'bg-red-50' },
            { label: 'Confirmed bookings', value: bookedTotal, color: 'text-purple-600', bg: 'bg-purple-50' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-xl border border-gray-100 p-3 text-center`}>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))
        )}
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h2 className="text-base font-semibold text-gray-900">{MONTHS[month]} {year}</h2>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-4 md:p-6">
            <div className="grid grid-cols-7 mb-3">
              {DAYS.map(d => <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 35 }).map((_, i) => (
                <div key={i} className="h-12 sm:h-14 rounded-xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <div className="p-4 md:p-6">
            <div className="grid grid-cols-7 mb-3">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} />;
                const dateStr = toDateStr(year, month, day);
                const status = availability[dateStr] as DayStatus | undefined;
                const isPast = dateStr < todayStr;
                const isToday = dateStr === todayStr;
                const isSaving = updateAvailability.isPending && updateAvailability.variables?.date === dateStr;

                let cls = 'relative flex items-center justify-center w-full h-12 sm:h-14 rounded-xl text-sm font-medium transition-all border ';
                if (isPast) cls += 'bg-gray-50 border-gray-100 text-gray-300 cursor-default';
                else if (status === 'booked') cls += 'bg-purple-100 border-purple-200 text-purple-700 cursor-default';
                else if (status === 'blocked') cls += 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100 cursor-pointer';
                else if (isToday) cls += 'bg-gradient-to-br from-purple-600 to-pink-600 border-transparent text-white cursor-pointer shadow-md shadow-purple-500/20';
                else cls += 'bg-white border-gray-200 text-gray-700 hover:border-purple-300 hover:bg-purple-50 cursor-pointer';

                return (
                  <button
                    key={dateStr}
                    onClick={() => !isPast && !isSaving && toggleDate(dateStr, status)}
                    disabled={isPast || status === 'booked'}
                    className={cls}
                    title={
                      status === 'blocked' ? 'Blocked — click to unblock'
                      : status === 'booked' ? 'Confirmed booking'
                      : 'Available — click to block'
                    }
                  >
                    {isSaving ? (
                      <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : day}
                    {status === 'blocked' && !isPast && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-400" />
                    )}
                    {status === 'booked' && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-purple-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
