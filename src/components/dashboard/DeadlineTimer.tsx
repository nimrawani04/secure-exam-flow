import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface DeadlineTimerProps {
  deadline: Date;
  label?: string;
}

export function DeadlineTimer({ deadline, label = 'Deadline' }: DeadlineTimerProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(deadline));

  function getTimeLeft(deadline: Date) {
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();

    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      expired: false,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(deadline));
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  const isUrgent = timeLeft.days === 0 && timeLeft.hours < 12;
  const isWarning = timeLeft.days === 0 && timeLeft.hours < 24;

  if (timeLeft.expired) {
    return (
      <div className="border-y border-rose-300/60 dark:border-rose-500/30 py-3">
        <span className="text-[13px] font-semibold text-rose-700 dark:text-rose-400">
          Deadline Passed
        </span>
      </div>
    );
  }

  return (
    <section className="space-y-2.5">
      <div className="pb-2 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
        <span
          className={cn(
            'text-[14px] font-semibold',
            isUrgent
              ? 'text-rose-700 dark:text-rose-400'
              : isWarning
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-[#18202e] dark:text-[#f1f5f9]'
          )}
        >
          {label}
        </span>
      </div>

      <div className="grid grid-cols-4 border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-3 text-center">
        {[
          { value: timeLeft.days, label: 'Days' },
          { value: timeLeft.hours, label: 'Hours' },
          { value: timeLeft.minutes, label: 'Mins' },
          { value: timeLeft.seconds, label: 'Secs' },
        ].map((item) => (
          <div key={item.label} className="space-y-0.5">
            <div
              className={cn(
                'font-sans text-[24px] font-semibold leading-tight tabular-nums',
                isUrgent
                  ? 'text-rose-700 dark:text-rose-400'
                  : isWarning
                    ? 'text-amber-700 dark:text-amber-300'
                    : item.label === 'Days'
                      ? 'text-[#0d7a6b] dark:text-[#2dd4bf]'
                      : 'text-[#18202e] dark:text-[#f1f5f9]'
              )}
            >
              {String(item.value).padStart(2, '0')}
            </div>
            <div className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8]">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
