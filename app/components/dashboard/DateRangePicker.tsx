"use client";

import { useState, useRef, useEffect } from "react";
import { FaCalendarAlt, FaChevronLeft, FaChevronRight, FaCaretDown } from "react-icons/fa";

export type DateRangeValue = {
  label: string;
  startDate: Date | null;
  endDate: Date | null;
  key: string; // 'today', 'yesterday', 'last_7', 'custom', etc.
};

interface DateRangePickerProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
}

const PRESETS = [
  { label: "Today", key: "today" },
  { label: "Yesterday", key: "yesterday" },
  { label: "Last 7 Days", key: "last_7" },
  { label: "Last 30 Days", key: "last_30" },
  { label: "This Month", key: "this_month" },
  { label: "Last Month", key: "last_month" },
  { label: "This Year", key: "this_year" },
  // { label: "Entire Duration", key: "all_time" }, // Optional
  { label: "Custom Range", key: "custom" },
];

export default function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);



  // Format date for display label (Jan 1, 2024)
  const formatDateLabel = (date: Date | null) => {
    if (!date) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 hover:border-gray-300 focus:ring-2 focus:ring-primary/20 transition-all"
      >
        <FaCalendarAlt className="w-3.5 h-3.5 text-gray-400" />
        <span className="font-medium">
          {value.key === 'custom' && value.startDate && value.endDate
            ? `${formatDateLabel(value.startDate)} - ${formatDateLabel(value.endDate)}`
            : PRESETS.find(p => p.key === value.key)?.label || value.label}
        </span>
        <FaCaretDown className="w-3 h-3 text-gray-400 ml-1" />
      </button>

      {/* Popover */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-100 z-50 flex overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
          <CalendarPanel 
            value={value} 
            onChange={(v) => {
              onChange(v);
              // Only close if it's a preset, otherwise keep open for custom selection
              if (v.key !== 'custom') setIsOpen(false);
            }} 
            onClose={() => setIsOpen(false)}
          />
        </div>
      )}
    </div>
  );
}

function CalendarPanel({ value, onChange, onClose }: DateRangePickerProps & { onClose: () => void }) {
  // Calendar view state (which month acts as the left calendar)
  const [viewDate, setViewDate] = useState(new Date());

  // Input states for custom range
  const [startInput, setStartInput] = useState(
    value.startDate ? value.startDate.toISOString().split('T')[0] : ''
  );
  const [endInput, setEndInput] = useState(
    value.endDate ? value.endDate.toISOString().split('T')[0] : ''
  );

  // Derived state to sync inputs when props change
  const [prevStart, setPrevStart] = useState(value.startDate);
  const [prevEnd, setPrevEnd] = useState(value.endDate);

  if (value.startDate !== prevStart) {
    setPrevStart(value.startDate);
    setStartInput(value.startDate ? value.startDate.toISOString().split('T')[0] : '');
  }

  if (value.endDate !== prevEnd) {
    setPrevEnd(value.endDate);
    setEndInput(value.endDate ? value.endDate.toISOString().split('T')[0] : '');
  }

  // Helper to handle day click
  const handleDayClick = (date: Date) => {
    let newStart = value.startDate;
    let newEnd = value.endDate;

    // Logic for custom selection:
    // If we are not in 'custom' mode, or both dates set, reset to start selection
    if (value.key !== 'custom' || (value.startDate && value.endDate)) {
      newStart = date;
      newEnd = null;
      setStartInput(date.toISOString().split('T')[0]);
      setEndInput('');
    } else if (!value.startDate) {
      newStart = date;
      setStartInput(date.toISOString().split('T')[0]);
    } else if (!value.endDate) {
      // If clicked date is before start, swap them
      if (date < value.startDate) {
        newEnd = value.startDate;
        newStart = date;
      } else {
        newEnd = date;
      }
      setStartInput(newStart!.toISOString().split('T')[0]);
      setEndInput(newEnd!.toISOString().split('T')[0]);
    }

    onChange({
      key: 'custom',
      label: 'Custom Range',
      startDate: newStart,
      endDate: newEnd
    });
  };

  const handlePresetClick = (key: string, label: string) => {
    const today = new Date();
    let start: Date | null = null;
    let end: Date | null = null;

    switch (key) {
      case 'today':
        start = today;
        end = today;
        break;
      case 'yesterday':
        const y = new Date(today);
        y.setDate(y.getDate() - 1);
        start = y;
        end = y;
        break;
      case 'last_7':
        const l7 = new Date(today);
        l7.setDate(l7.getDate() - 6);
        start = l7;
        end = today;
        break;
      case 'last_30':
        const l30 = new Date(today);
        l30.setDate(l30.getDate() - 29);
        start = l30;
        end = today;
        break;
      case 'this_month':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        break;
      case 'last_month':
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      case 'this_year':
        start = new Date(today.getFullYear(), 0, 1);
        end = new Date(today.getFullYear(), 11, 31);
        break;
      case 'custom':
        start = value.startDate;
        end = value.endDate;
        break;
    }

    onChange({ key, label, startDate: start, endDate: end });
  };

  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  return (
    <div className="flex flex-col md:flex-row w-[800px] max-w-[90vw] h-[500px]">
      {/* Sidebar Presets */}
      <div className="w-40 border-r border-gray-100 bg-gray-50/50 p-2 flex flex-col gap-1 shrink-0 overflow-y-auto">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => handlePresetClick(p.key, p.label)}
            className={`text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              value.key === p.key
                ? 'bg-primary text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Main Calendar Area */}
      <div className="flex-1 flex flex-col">
        {/* Date Inputs Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between gap-4">
          <div className="flex gap-4 flex-1">
            <div className="flex-1 relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <FaCalendarAlt className="w-3.5 h-3.5" />
              </div>
              <input
                type="date"
                value={startInput}
                onChange={(e) => {
                  setStartInput(e.target.value);
                  const d = new Date(e.target.value);
                  if(!isNaN(d.getTime())) {
                    onChange({ ...value, key: 'custom', startDate: d });
                    setViewDate(d);
                  }
                }}
                className={`w-full pl-9 pr-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-primary/20 transition-all ${
                  value.key === 'custom' && !value.endDate ? 'border-primary ring-2 ring-primary/20' : 'border-gray-200'
                }`}
              />
            </div>
            <div className="flex-1 relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <FaCalendarAlt className="w-3.5 h-3.5" />
              </div>
              <input
                type="date"
                value={endInput}
                min={startInput}
                onChange={(e) => {
                  setEndInput(e.target.value);
                  const d = new Date(e.target.value);
                  if(!isNaN(d.getTime())) {
                    onChange({ ...value, key: 'custom', endDate: d });
                  }
                }}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 p-4 flex gap-8">
          <MonthCalendar 
            month={viewDate} 
            onPrev={prevMonth} 
            startDate={value.startDate} 
            endDate={value.endDate} 
            onDayClick={handleDayClick}
          />
          <MonthCalendar 
            month={new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1)} 
            onNext={nextMonth} 
            startDate={value.startDate} 
            endDate={value.endDate} 
            onDayClick={handleDayClick}
            isRight
          />
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (value.startDate && value.endDate) {
                onClose();
              }
            }}
            disabled={!value.startDate || !value.endDate}
            className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            Apply Range
          </button>
        </div>
      </div>
    </div>
  );
}

function MonthCalendar({ 
  month, 
  onPrev, 
  onNext, 
  startDate, 
  endDate, 
  onDayClick,
  isRight 
}: { 
  month: Date; 
  onPrev?: () => void; 
  onNext?: () => void;
  startDate: Date | null;
  endDate: Date | null;
  onDayClick: (d: Date) => void;
  isRight?: boolean;
}) {
  const monthLabel = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay(); // 0 = Sun
  
  const days = [];
  // Empty slots for start of month
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  // Days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(month.getFullYear(), month.getMonth(), i));
  }

  // Check if date is selected
  const isSelected = (d: Date) => {
    if (!startDate) return false;
    const t = d.getTime();
    const s = startDate.getTime();
    if (!endDate) return t === s;
    const e = endDate.getTime();
    return t >= s && t <= e;
  };

  const isStart = (d: Date) => startDate && d.getTime() === startDate.getTime();
  const isEnd = (d: Date) => endDate && d.getTime() === endDate.getTime();
  const isInRange = (d: Date) => startDate && endDate && d.getTime() > startDate.getTime() && d.getTime() < endDate.getTime();

  return (
    <div className="flex-1">
      <div className="flex items-center justify-between mb-4">
        {!isRight && (
          <button onClick={onPrev} className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600">
            <FaChevronLeft className="w-3 h-3" />
          </button>
        )}
        {/* Spacer if button missing to keep center alignment */}
        {isRight && <div className="w-5" />}
        
        <span className="font-bold text-gray-800">{monthLabel}</span>

        {isRight && (
          <button onClick={onNext} className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600">
            <FaChevronRight className="w-3 h-3" />
          </button>
        )}
        {!isRight && <div className="w-5" />}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
          <div key={d} className="text-xs font-medium text-gray-400 py-2">{d}</div>
        ))}
        {days.map((d, i) => {
          if (!d) return <div key={`empty-${i}`} />;
          
          const selected = isSelected(d);
          const start = isStart(d);
          const end = isEnd(d);
          const range = isInRange(d);
          const today = new Date();
          const isToday = d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();

          return (
            <button
              key={i}
              onClick={() => onDayClick(d)}
              className={`
                relative h-9 w-full flex items-center justify-center text-sm transition-all
                ${start ? 'bg-primary text-white rounded-l-md z-10' : ''}
                ${end ? 'bg-primary text-white rounded-r-md z-10' : ''}
                ${range ? 'bg-primary/10 text-primary' : ''}
                ${!selected && !range ? 'hover:bg-gray-100 text-gray-700 hover:text-gray-900 rounded-md' : ''}
                ${isToday && !selected && !range ? 'font-bold text-primary ring-1 ring-primary/30' : ''}
                ${(start && end) ? 'rounded-md' : ''} 
              `}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
