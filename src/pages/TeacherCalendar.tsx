import { useState, useMemo, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { useTeacherCalendar, type TeacherSessionStatus } from '@/hooks/useTeacherCalendar';
import { useTeacherCustomEntries } from '@/hooks/useTeacherCustomEntries';
import { useTeacherSubjects } from '@/hooks/useTeacherSubjects';
import { AddCalendarEntryDialog } from '@/components/calendar/AddCalendarEntryDialog';

import { format, isSameDay, startOfDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle2, Upload, Pencil, Trash2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { EXAM_TYPE_LABELS } from '@/types';


const STATUS_CONFIG: Record<TeacherSessionStatus, {
  color: string;
  dotClass: string;
  icon: typeof Clock;
  label: string;
  emoji: string;
}> = {
  pending: {
    color: 'bg-destructive/15 text-destructive border-destructive/20',
    dotClass: 'bg-destructive',
    icon: Clock,
    label: 'Pending',
    emoji: '🔴',
  },
  submitted: {
    color: 'bg-success/15 text-success border-success/20',
    dotClass: 'bg-success',
    icon: CheckCircle2,
    label: 'Submitted',
    emoji: '🟢',
  },
};

// Unified event type for both HOD sessions and custom entries
interface UnifiedEvent {
  id: string;
  title: string;
  subtitle: string;
  examType: string;
  examDate: Date | null;
  submissionDeadline: Date;
  status: TeacherSessionStatus;
  isCustom: boolean;
  isHODSession: boolean;
  paperId?: string;
}

export default function TeacherCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const today = startOfDay(new Date());
  const { events: hodEvents, isLoading: hodLoading, refetch: refetchHOD } = useTeacherCalendar();
  const {
    entries: customEntries,
    isLoading: customLoading,
    refetch: refetchCustom,
    addEntry,
    updateEntry,
    deleteEntry,
    toggleStatus,
  } = useTeacherCustomEntries();
  const { subjects } = useTeacherSubjects();

  const isLoading = hodLoading || customLoading;

  // Real-time subscriptions
  useEffect(() => {
    const ch1 = supabase
      .channel('teacher-calendar-papers')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'exam_papers' }, () => refetchHOD())
      .subscribe();

    const ch2 = supabase
      .channel('teacher-calendar-custom')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teacher_calendar_entries' }, () => refetchCustom())
      .subscribe();

    return () => {
      supabase.removeChannel(ch1);
      supabase.removeChannel(ch2);
    };
  }, [refetchHOD, refetchCustom]);

  // Merge HOD sessions + custom entries into unified list
  const allEvents = useMemo<UnifiedEvent[]>(() => {
    const fromHOD: UnifiedEvent[] = hodEvents.map((ev) => ({
      id: ev.id,
      title: ev.subjectName,
      subtitle: `${ev.subjectCode} · ${EXAM_TYPE_LABELS[ev.examType] || ev.examType} · Sem ${ev.semester}`,
      examType: ev.examType,
      examDate: ev.examDate,
      submissionDeadline: ev.submissionDeadline,
      status: ev.status,
      isCustom: false,
      isHODSession: true,
      paperId: ev.paperId,
    }));

    const fromCustom: UnifiedEvent[] = customEntries.map((e) => ({
      id: e.id,
      title: e.title,
      subtitle: [
        e.examType ? EXAM_TYPE_LABELS[e.examType] || e.examType : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'Custom Entry',
      examType: e.examType || 'other',
      examDate: e.examDate,
      submissionDeadline: e.submissionDeadline,
      status: e.status,
      isCustom: true,
      isHODSession: false,
    }));

    return [...fromHOD, ...fromCustom];
  }, [hodEvents, customEntries]);

  // Group events by date for calendar dots
  const eventsByDate = useMemo(() => {
    const map = new Map<string, UnifiedEvent[]>();
    for (const ev of allEvents) {
      const dates = [ev.submissionDeadline];
      if (ev.examDate) dates.push(ev.examDate);
      for (const d of dates) {
        const key = format(d, 'yyyy-MM-dd');
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(ev);
      }
    }
    return map;
  }, [allEvents]);

  // Events for selected date
  const selectedEvents = useMemo(() => {
    if (!selectedDate) return [];
    return allEvents.filter(
      (ev) =>
        isSameDay(ev.submissionDeadline, selectedDate) ||
        (ev.examDate && isSameDay(ev.examDate, selectedDate))
    );
  }, [allEvents, selectedDate]);

  // Status counts
  const statusCounts = useMemo(() => {
    const counts: Record<TeacherSessionStatus, number> = { pending: 0, submitted: 0 };
    for (const ev of allEvents) counts[ev.status]++;
    return counts;
  }, [allEvents]);

  const handleDelete = async (id: string) => {
    const result = await deleteEntry(id);
    if (result.success) toast.success('Entry removed');
    else toast.error('Failed to remove entry');
  };

  const handleToggle = async (id: string, currentStatus: 'pending' | 'submitted') => {
    const result = await toggleStatus(id, currentStatus);
    if (result.success) toast.success(`Marked as ${currentStatus === 'pending' ? 'Submitted' : 'Pending'}`);
  };

  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="Teacher · Calendar"
        title={
          <>
            Exam <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Calendar</em>
          </>
        }
        description="Track your exam dates, submission deadlines, and paper status."
        actions={<AddCalendarEntryDialog subjects={subjects} onSave={addEntry} />}
      >
        <div className="space-y-8">
          {/* Status strip — matches HOD dashboard */}
          <div className="grid grid-cols-3 border-y border-[#e8e2da] dark:border-[#1c2d3d] divide-x divide-[#e8e2da] dark:divide-[#1c2d3d]">
            <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
                Total
              </span>
              <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#0d7a6b] dark:text-[#2dd4bf]">
                {allEvents.length}
              </span>
            </div>
            <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
                Pending
              </span>
              <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#92400e] dark:text-[#fbbf24]">
                {statusCounts.pending}
              </span>
            </div>
            <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
                Submitted
              </span>
              <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#065f46] dark:text-[#34d399]">
                {statusCounts.submitted}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[336px_1fr] items-start">
            {/* Calendar */}
            <section className="mx-auto lg:mx-0">
              <div className="border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2 mb-3 flex items-baseline justify-between">
                <h2 className="text-[14px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Month view
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedDate(new Date())}
                  className="text-[12px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4"
                >
                  Today
                </button>
              </div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="pointer-events-auto p-0"
                disabled={(date) => startOfDay(date) < today}
                fromDate={today}
                modifiers={{
                  hasEvent: (date) => eventsByDate.has(format(date, 'yyyy-MM-dd')),
                }}
                modifiersClassNames={{
                  hasEvent: 'font-semibold',
                }}
                components={{
                  DayContent: ({ date }) => {
                    const key = format(date, 'yyyy-MM-dd');
                    const dayEvents = eventsByDate.get(key);
                    return (
                      <div className="relative flex flex-col items-center">
                        <span>{date.getDate()}</span>
                        {dayEvents && dayEvents.length > 0 && (
                          <div className="flex gap-0.5 mt-0.5">
                            {dayEvents.slice(0, 3).map((ev, i) => (
                              <span
                                key={i}
                                className={cn(
                                  'h-1 w-1 rounded-full',
                                  STATUS_CONFIG[ev.status].dotClass
                                )}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  },
                }}
              />
            </section>

            {/* Selected Day Details */}
            <section className="min-w-0">
              <div className="border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2 mb-3 flex items-baseline justify-between gap-3">
                <h2 className="text-[14px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  {selectedDate ? format(selectedDate, 'EEEE, d MMMM yyyy') : 'Select a date'}
                </h2>
                <span className="text-[12px] tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                  {selectedEvents.length} item{selectedEvents.length === 1 ? '' : 's'}
                </span>
              </div>

              {isLoading ? (
                <p className="py-8 text-[13px] text-[#64748b] dark:text-[#94a3b8]">Loading…</p>
              ) : selectedEvents.length === 0 ? (
                <p className="py-10 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                  No exams or deadlines on this date.
                </p>
              ) : (
                <div className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80">
                  {selectedEvents.map((ev) => {
                    const isDeadlineDay = isSameDay(ev.submissionDeadline, selectedDate!);
                    const isExamDay = ev.examDate && isSameDay(ev.examDate, selectedDate!);

                    return (
                      <div
                        key={`${ev.id}-${isDeadlineDay ? 'dl' : 'ex'}`}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-[13.5px] font-medium text-[#18202e] dark:text-[#f1f5f9] truncate">
                            {ev.title}
                            {ev.isCustom && (
                              <span className="ml-2 text-[10.5px] font-normal text-[#64748b] dark:text-[#94a3b8]">
                                Custom
                              </span>
                            )}
                          </p>
                          <p className="text-[12px] text-[#64748b] dark:text-[#b2c2d3] mt-0.5">
                            {ev.subtitle}
                            {isDeadlineDay ? ' · Submission deadline' : ''}
                            {isExamDay ? ' · Exam day' : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={cn(
                              'text-[12px] font-semibold',
                              ev.status === 'submitted'
                                ? 'text-[#065f46] dark:text-[#34d399]'
                                : 'text-[#92400e] dark:text-[#fbbf24]'
                            )}
                          >
                            {ev.status === 'submitted' ? 'Submitted' : 'Pending'}
                          </span>
                          {ev.isHODSession && ev.status === 'pending' && (
                            <Link
                              to="/upload"
                              className="text-[12px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4"
                            >
                              Upload
                            </Link>
                          )}
                          {ev.isCustom && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggle(ev.id, ev.status)}
                                className="text-[12px] font-medium text-[#475569] dark:text-[#cbd5e1] hover:underline underline-offset-4"
                              >
                                {ev.status === 'pending' ? 'Mark done' : 'Reopen'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(ev.id)}
                                className="text-[12px] font-medium text-rose-600 dark:text-rose-400 hover:underline underline-offset-4"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* All upcoming entries — flat hairline table */}
          <section>
            <div className="border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2 mb-1 flex items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                All upcoming entries
              </h2>
              <span className="text-[12px] font-semibold tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                {allEvents.length} total
              </span>
            </div>

            {isLoading ? (
              <p className="py-8 text-[13px] text-[#64748b] dark:text-[#94a3b8]">Loading…</p>
            ) : allEvents.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                No entries yet. Add a custom entry or wait for your HOD to create exam sessions.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e8e2da] dark:border-[#1c2d3d] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8]">
                      <th className="py-2.5 pr-4">Title</th>
                      <th className="py-2.5 px-4">Deadline</th>
                      <th className="py-2.5 px-4">Exam Date</th>
                      <th className="py-2.5 pl-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
                    {[...allEvents]
                      .sort((a, b) => a.submissionDeadline.getTime() - b.submissionDeadline.getTime())
                      .map((ev) => (
                        <tr
                          key={`${ev.id}-${ev.isCustom ? 'c' : 'h'}`}
                          onClick={() => setSelectedDate(ev.submissionDeadline)}
                          className="cursor-pointer transition-colors hover:bg-[#ede9e2]/45 dark:hover:bg-[#131c27]/60"
                        >
                          <td className="py-3 pr-4 font-medium text-[#18202e] dark:text-[#f1f5f9]">
                            {ev.title}
                            {ev.isCustom && (
                              <span className="ml-2 text-[11px] font-normal text-[#64748b] dark:text-[#94a3b8]">
                                Custom
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#475569] dark:text-[#cbd5e1] whitespace-nowrap">
                            {format(ev.submissionDeadline, 'd MMM yyyy')}
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] text-[#64748b] dark:text-[#94a3b8] whitespace-nowrap">
                            {ev.examDate ? format(ev.examDate, 'd MMM yyyy') : '—'}
                          </td>
                          <td
                            className={cn(
                              'py-3 pl-4 text-right font-semibold whitespace-nowrap',
                              ev.status === 'submitted'
                                ? 'text-[#065f46] dark:text-[#34d399]'
                                : 'text-[#92400e] dark:text-[#fbbf24]'
                            )}
                          >
                            {ev.status === 'submitted' ? 'Submitted' : 'Pending'}
                          </td>
                        </tr>
                      ))}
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
