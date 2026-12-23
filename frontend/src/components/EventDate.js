import React from 'react';
import { daysUntil, formatDate } from '../utils/format';

/** Calendar-leaf date used wherever an event is listed. */
const EventDate = ({ date, className = '' }) => {
  const past = daysUntil(date) < 0;
  return (
    <div className={`w-14 shrink-0 self-start overflow-hidden rounded-lg border text-center ${past ? 'border-ink-200' : 'border-neel-200'} ${className}`}>
      <div className={`py-1 text-xs font-bold leading-none ${past ? 'bg-ink-100 text-ink-500' : 'bg-neel-600 text-white'}`}>
        {formatDate(date, { month: 'short' })}
      </div>
      <div className={`bg-white py-1.5 font-display text-2xl font-bold leading-none ${past ? 'text-ink-500' : 'text-ink-900'}`}>
        {new Date(date).getDate()}
      </div>
    </div>
  );
};

export default EventDate;
