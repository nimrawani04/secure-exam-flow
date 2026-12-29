import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { Calendar } from '@/components/ui/calendar';
import { useHODPapers } from '@/hooks/useHODPapers';
import { useHODExamSessions } from '@/hooks/useHODExamSessions';
import { format, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { EXAM_TYPE_LABELS } from '@/types';

type PaperStatusKey =
  | 'not_selected'
  | 'needs_resubmission'
  | 'approved'
  | 'locked'
  | 'resubmitted_pending'
  | 'pending_review';

interface CalendarEvent {
  id: string;
  date: Date;
  deadlineDate: Date;
  subjectName: string;
  subjectCode: string;
  examType: string;
  status: PaperStatusKey;
  label: string;
}

const STATUS_CONFIG: Record<PaperStatusKey, { dotClass: string; textClass: string; label: string }> = {
  pending_review: {
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700 dark:text-amber-300',
    label: 'Pending Review',
  },
  not_selected: {
    dotClass: 'bg-slate-400',
    textClass: 'text-[#64748b] dark:text-[#94a3b8]',
    label: 'Not Selected',
  },
  needs_resubmission: {
    dotClass: 'bg-rose-500',
    textClass: 'text-rose-700 dark:text-rose-300',
    label: 'Needs Resubmission',
  },
  approved: {
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    label: 'Approved',
  },
  locked: {
    dotClass: 'bg-[#0d7a6b] dark:bg-[#2dd4bf]',
    textClass: 'text-[#0d7a6b] dark:text-[#2dd4bf]',
    label: 'Locked',
  },
  resubmitted_pending: {
    dotClass: 'bg-violet-500',
    textClass: 'text-violet-700 dark:text-violet-300',
    label: 'Resubmitted',
  },
};

function mapPaperStatus(status: string, isSelected: boolean): PaperStatusKey {
  if (status === 'locked') return 'locked';
  if (status === 'approved' && isSelected) return 'locked';
  if (status === 'approved') return 'approved';
  if (status === 'resubmission_requested' || status === 'rejected') return 'needs_resubmission';
  if (status === 'pending_review') return 'pending_review';
  return 'not_selected';
}

export default function HODCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const { papers, isLoading: papersLoading } = useHODPapers();
  const { sessions, isLoading: sessionsLoading } = useHODExamSessions();

  const isLoading = papersLoading || sessionsLoading;

  const events = useMemo<CalendarEvent[]>(() => {
    const grouped: Record<string, CalendarEvent> = {};
    const priority: PaperStatusKey[] = [
      'locked',
      'approved',
      'resubmitted_pending',
      'pending_review',
      'needs_resubmission',
      'not_selected',
    ];

    for (const paper of papers) {
      const key = `${paper.subjectId}-${paper.examType}`;
      const status = mapPaperStatus(paper.status, paper.isSelected);
      const existing = grouped[key];

      if (!existing || priority.indexOf(status) < priority.indexOf(existing.status)) {
        grouped[key] = {
          id: paper.id,
          date: paper.deadline,
          deadlineDate: paper.deadline,
          subjectName: paper.subjectName,
          subjectCode: paper.subjectCode,
          examType: paper.examType,
          status,
          label: `${paper.subjectCode} · ${EXAM_TYPE_LABELS[paper.examType] || paper.examType}`,
        };
      }
    }

    for (const session of sessions) {
      const key = `${session.subjectId}-${session.examType}`;
      if (!grouped[key]) {
        grouped[key] = {
          id: session.id,
          date: new Date(session.examDate),
          deadlineDate: new Date(session.submissionDeadline),
          subjectName: session.subjectName,
          subjectCode: session.subjectCode,
          examType: session.examType,
          status: 'not_selected',
          label: `${session.subjectCode} · ${EXAM_TYPE_LABELS[session.examType] || session.examType}`,
        };
      } else {
        grouped[key].date = new Date(session.examDate);
      }
    }

    return Object.values(grouped).sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [papers, sessions]);

  const eventDates = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const key = format(ev.date, 'yyyy-MM-dd');
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    }
    return map;
  }, [events]);

  const selectedEvents = useMemo(() => {
    if (!selectedDate) return [];
    return events.filter((ev) => isSameDay(ev.date, selectedDate));
  }, [events, selectedDate]);

  const statusCounts = useMemo(() => {
    const counts: Record<PaperStatusKey, number> = {
      not_selected: 0,
      needs_resubmission: 0,
      approved: 0,
      locked: 0,
      resubmitted_pending: 0,
      pending_review: 0,
    };
    for (const ev of events) counts[ev.status]++;
    return counts;
  }, [events]);

  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="HOD · Calendar"
        title={
          <>
            Exam <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Schedule</em>
          </>
        }
        description="Submission deadlines and examination dates across your department."
        actions={
          <button
            type="button"
            onClick={() => setSelectedDate(new Date())}
            className="inline-flex h-8 items-center justify-center rounded-lg border border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] px-3.5 text-[12.5px] font-medium text-[#18202e] dark:text-[#e2eaf4] transition-colors hover:bg-[#ede9e2] dark:hover:bg-[#131c27]"
          >
            Jump to today
          </button>
        }
      >
        <div className="space-y-8">
          {/* Status strip — matches dashboard design (label on top, big number below, no dots) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-y border-[#e8e2da] dark:border-[#1c2d3d] divide-y lg:divide-y-0 divide-[#e8e2da] dark:divide-[#1c2d3d]">
            {(Object.entries(STATUS_CONFIG) as [PaperStatusKey, (typeof STATUS_CONFIG)[PaperStatusKey]][]).map(
              ([key, cfg], i) => (
                <div
                  key={key}
                  className={cn(
                    'flex flex-col gap-1 px-4 py-3.5',
                    i < 5 && 'lg:border-r lg:border-[#e8e2da] dark:lg:border-[#1c2d3d]',
                    i % 2 === 0 && 'border-r border-[#e8e2da] dark:border-[#1c2d3d] sm:border-r-0 lg:border-r'
                  )}
                >
                  <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
                    {cfg.label}
                  </span>
                  <span className={cn('font-sans text-[28px] sm:text-[30px] font-semibold leading-tight tabular-nums', cfg.textClass)}>
                    {statusCounts[key]}
                  </span>
                </div>
              )
            )}
          </div>

          {/* Clean two-column calendar + agenda without heavy card chrome */}
          <div className="grid items-start gap-8 lg:grid-cols-[336px_1fr]">
            <section className="mx-auto lg:mx-0">
              <div className="border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2 mb-3 flex items-baseline justify-between">
                <h2 className="text-[14px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Month view
                </h2>
                <span className="text-[12px] tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                  {eventDates.size} active day{eventDates.size === 1 ? '' : 's'}
                </span>
              </div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="pointer-events-auto p-0"
                modifiers={{
                  hasEvent: (date) => eventDates.has(format(date, 'yyyy-MM-dd')),
                }}
                modifiersClassNames={{
                  hasEvent: 'font-semibold',
                }}
                classNames={{
                  caption_label: 'text-[14.5px] font-semibold text-[#18202e] dark:text-[#f1f5f9]',
                  nav_button:
                    'h-7 w-7 rounded-md border border-[#e8e2da] dark:border-[#1c2d3d] bg-transparent p-0 text-[#475569] dark:text-[#cbd5e1] opacity-100 hover:bg-[#ede9e2] dark:hover:bg-[#131c27]',
                  head_cell:
                    'w-11 rounded-md text-[11px] font-medium uppercase text-[#64748b] dark:text-[#94a3b8]',
                  cell: 'h-11 w-11 p-0 text-center text-[13px] relative focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-transparent',
                  day: 'h-11 w-11 rounded-lg p-0 font-normal tabular-nums text-[#18202e] dark:text-[#e2eaf4] hover:bg-[#ede9e2] dark:hover:bg-[#131c27] aria-selected:opacity-100',
                  day_selected:
                    '!bg-[#0d7a6b] !text-white hover:!bg-[#0b6a5e] focus:!bg-[#0d7a6b] dark:!bg-[#2dd4bf] dark:!text-[#0c1118]',
                  day_today:
                    'font-semibold ring-1 ring-inset ring-[#0d7a6b]/60 dark:ring-[#2dd4bf]/60 rounded-lg',
                  day_outside: 'text-[#94a3b8] dark:text-[#475569] opacity-50',
                  day_disabled: 'text-[#94a3b8] dark:text-[#475569] opacity-40',
                }}
                components={{
                  IconLeft: () => <ChevronLeft className="h-3.5 w-3.5" />,
                  IconRight: () => <ChevronRight className="h-3.5 w-3.5" />,
                  DayContent: ({ date }: { date: Date }) => {
                    const key = format(date, 'yyyy-MM-dd');
                    const dayEvents = eventDates.get(key);
                    const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;
                    return (
                      <span className="flex flex-col items-center justify-center leading-none">
                        <span className="text-[13px] tabular-nums">{date.getDate()}</span>
                        {dayEvents && dayEvents.length > 0 && (
                          <span className="mt-1 flex items-center gap-[3px]">
                            {dayEvents.slice(0, 3).map((ev, i) => (
                              <span
                                key={i}
                                className={cn(
                                  'h-1 w-1 rounded-full',
                                  isSelected
                                    ? 'bg-white/90 dark:bg-[#0c1118]/80'
                                    : STATUS_CONFIG[ev.status].dotClass
                                )}
                              />
                            ))}
                          </span>
                        )}
                      </span>
                    );
                  },
                }}
              />
            </section>

            {/* Selected day agenda */}
            <section className="min-w-0">
              <div className="border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2 mb-3 flex items-baseline justify-between gap-3">
                <h2 className="text-[14px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  {selectedDate ? format(selectedDate, 'EEEE, d MMMM yyyy') : 'Select a date'}
                </h2>
                {selectedDate && (
                  <span className="text-[12px] tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                    {selectedEvents.length} item{selectedEvents.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>

              {isLoading ? (
                <div className="flex items-center gap-2 py-8 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#0d7a6b] dark:text-[#2dd4bf]" />
                  <span>Loading calendar…</span>
                </div>
              ) : selectedEvents.length === 0 ? (
                <div className="py-10 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                  No paper deadlines or exams scheduled for this date.
                </div>
              ) : (
                <div className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80">
                  {selectedEvents.map((ev) => {
                    const cfg = STATUS_CONFIG[ev.status];
                    return (
                      <div key={ev.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-medium text-[#18202e] dark:text-[#f1f5f9] truncate">
                            {ev.subjectName}{' '}
                            <span className="font-mono text-[12px] font-normal text-[#64748b] dark:text-[#94a3b8]">
                              ({ev.subjectCode})
                            </span>
                          </p>
                          <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                            {EXAM_TYPE_LABELS[ev.examType] || ev.examType} · Deadline{' '}
                            {format(ev.deadlineDate, 'd MMM yyyy')}
                          </p>
                        </div>
                        <span className={cn('text-[12px] font-semibold shrink-0', cfg.textClass)}>
                          {cfg.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* All deadlines — clean borderless table */}
          <section>
            <div className="border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2 mb-1 flex items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                All paper deadlines
              </h2>
              <span className="text-[12px] font-semibold tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                {events.length} total
              </span>
            </div>

            {isLoading ? (
              <div className="flex items-center gap-2 py-8 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                <Loader2 className="h-4 w-4 animate-spin text-[#0d7a6b] dark:text-[#2dd4bf]" />
                <span>Loading deadlines…</span>
              </div>
            ) : events.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                No exam sessions or papers found for your department.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e8e2da] dark:border-[#1c2d3d] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8]">
                      <th className="py-2.5 pr-4">Subject</th>
                      <th className="py-2.5 px-4">Code</th>
                      <th className="py-2.5 px-4">Exam Type</th>
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 pl-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
                    {events.map((ev) => {
                      const cfg = STATUS_CONFIG[ev.status];
                      const active = selectedDate ? isSameDay(ev.date, selectedDate) : false;
                      return (
                        <tr
                          key={ev.id}
                          onClick={() => setSelectedDate(ev.date)}
                          className={cn(
                            'cursor-pointer transition-colors hover:bg-[#ede9e2]/45 dark:hover:bg-[#131c27]/60',
                            active && 'bg-[#eaf6f4]/70 dark:bg-[rgba(45,212,191,0.08)]'
                          )}
                        >
                          <td className="py-3 pr-4 font-medium text-[#18202e] dark:text-[#f1f5f9]">
                            {ev.subjectName}
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#64748b] dark:text-[#94a3b8]">
                            {ev.subjectCode}
                          </td>
                          <td className="py-3 px-4 text-[#475569] dark:text-[#cbd5e1]">
                            {EXAM_TYPE_LABELS[ev.examType] || ev.examType}
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#475569] dark:text-[#cbd5e1] whitespace-nowrap">
                            {format(ev.date, 'd MMM yyyy')}
                          </td>
                          <td className={cn('py-3 pl-4 text-right font-semibold whitespace-nowrap', cfg.textClass)}>
                            {cfg.label}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </HodPageShell>
    </DashboardLayout>
  );
}
