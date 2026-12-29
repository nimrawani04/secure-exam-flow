import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useHODExamSessions, type CreateSessionInput } from '@/hooks/useHODExamSessions';
import {
  Plus,
  Calendar,
  Clock,
  Users,
  FileText,
  Loader2,
  Trash2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import type { Database } from '@/integrations/supabase/types';

type ExamType = Database['public']['Enums']['exam_type'];

const EXAM_TYPE_OPTIONS: { value: ExamType; label: string }[] = [
  { value: 'cia_1', label: 'CIA 1' },
  { value: 'cia_2', label: 'CIA 2' },
  { value: 'mid_term', label: 'Mid Term' },
  { value: 'end_term', label: 'End Semester' },
  { value: 'internal', label: 'Internal' },
  { value: 'practical', label: 'Practical Internal' },
  { value: 'practical_external', label: 'Practical External' },
];

const PRIMARY_GRADIENT = 'linear-gradient(135deg,#0fa88f,#0d7a6b)';

export default function HODExamSessions() {
  const { sessions, subjects, isLoading, createSession, deleteSession } = useHODExamSessions();
  const [createOpen, setCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [subjectId, setSubjectId] = useState('');
  const [examType, setExamType] = useState<ExamType | ''>('');
  const [semester, setSemester] = useState('');
  const [examDate, setExamDate] = useState('');
  const [submissionDeadline, setSubmissionDeadline] = useState('');

  const resetForm = () => {
    setSubjectId('');
    setExamType('');
    setSemester('');
    setExamDate('');
    setSubmissionDeadline('');
  };

  // Auto-set semester when subject is selected
  const handleSubjectChange = (id: string) => {
    setSubjectId(id);
    const subj = subjects.find((s) => s.id === id);
    if (subj) setSemester(String(subj.semester));
  };

  // Auto-set deadline when exam date changes (3 days before)
  const handleExamDateChange = (date: string) => {
    setExamDate(date);
    if (date) {
      const d = new Date(date);
      d.setDate(d.getDate() - 3);
      setSubmissionDeadline(d.toISOString().split('T')[0]);
    }
  };

  const canSubmit = subjectId && examType && semester && examDate && submissionDeadline;

  const handleCreate = async () => {
    if (!canSubmit || !examType) return;
    setIsSubmitting(true);
    const success = await createSession({
      subjectId,
      examType: examType as ExamType,
      semester: parseInt(semester),
      examDate: new Date(examDate).toISOString(),
      submissionDeadline: new Date(submissionDeadline).toISOString(),
    } as CreateSessionInput);
    setIsSubmitting(false);
    if (success) {
      resetForm();
      setCreateOpen(false);
    }
  };

  const activeSessions = sessions.filter((s) => s.status === 'active' && !isDatePast(s.examDate));
  const pastSessions = sessions.filter((s) => s.status !== 'active' || isDatePast(s.examDate));

  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="HOD · Sessions"
        title={<>Exam <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Sessions</em></>}
        description="Create and manage department exam paper submission sessions"
        actions={
          <Button
            onClick={() => setCreateOpen(true)}
            className="h-9 gap-2 rounded-[9px] border-0 text-[13px] font-medium text-white"
            style={{ background: PRIMARY_GRADIENT }}
          >
            <Plus className="h-4 w-4" />
            New Session
          </Button>
        }
      >
        <div className="space-y-8">

        {/* Active Sessions */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-3 border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2.5">
            <div>
              <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                Active sessions
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#64748b] dark:text-[#94a3b8]">
                Teachers can submit papers for these exams.
              </p>
            </div>
            <span className="text-[12.5px] font-semibold tabular-nums text-[#64748b] dark:text-[#94a3b8]">
              {activeSessions.length} total
            </span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-[#64748b] dark:text-[#94a3b8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0d7a6b] dark:text-[#2dd4bf]" />
              <span className="text-[13px]">Loading sessions…</span>
            </div>
          ) : activeSessions.length === 0 ? (
            <div className="py-12 text-center border-b border-[#e8e2da] dark:border-[#1c2d3d]">
              <p className="text-[13.5px] font-medium text-[#18202e] dark:text-[#e2eaf4]">No active sessions</p>
              <p className="mt-1 text-[12.5px] text-[#64748b] dark:text-[#94a3b8]">
                Create a new session to notify teachers about upcoming exams.
              </p>
            </div>
          ) : (
            <SessionTable sessions={activeSessions} onDelete={deleteSession} />
          )}
        </section>

        {/* Past Sessions */}
        {pastSessions.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-3 border-b border-[#e8e2da] dark:border-[#1c2d3d] pb-2.5">
              <div>
                <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Past sessions
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#64748b] dark:text-[#94a3b8]">
                  Prior sessions kept for reference.
                </p>
              </div>
              <span className="text-[12.5px] font-semibold tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                {pastSessions.length} total
              </span>
            </div>
            <SessionTable sessions={pastSessions} onDelete={deleteSession} isPastSession />
          </section>
        )}
      </div>

      {/* Create Session Dialog */}
      <Dialog open={createOpen} onOpenChange={(v) => { if (!v) resetForm(); setCreateOpen(v); }}>
        <DialogContent className="rounded-[14px] border-[#e8e2da] bg-white sm:max-w-lg dark:border-[#1c2d3d] dark:bg-[#101820]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[14px] font-semibold text-[#18202e] dark:text-[#e2eaf4]">
              <span className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-[#0d7a6b]/15 bg-[#eaf6f4] text-[#0d7a6b] dark:border-[rgba(45,212,191,0.2)] dark:bg-[rgba(45,212,191,0.08)] dark:text-[#2dd4bf]">
                <Plus className="h-4 w-4" />
              </span>
              Create Exam Session
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Course selection */}
            <div className="space-y-1.5">
              <Label className="text-[12px] font-medium text-[#64748b] dark:text-[#6b8299]">
                Course <span className="text-rose-500">*</span>
              </Label>
              <Select value={subjectId} onValueChange={handleSubjectChange}>
                <SelectTrigger className="h-10 rounded-lg border-[#e8e2da] bg-white text-[13px] text-[#18202e] dark:border-[#1c2d3d] dark:bg-[#101820] dark:text-[#e2eaf4]">
                  <SelectValue placeholder="Select a course..." />
                </SelectTrigger>
                <SelectContent className="rounded-[14px] border-[#e8e2da] bg-white dark:border-[#1c2d3d] dark:bg-[#101820]">
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.code}) – Sem {s.semester}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Exam type */}
            <div className="space-y-1.5">
              <Label className="text-[12px] font-medium text-[#64748b] dark:text-[#6b8299]">
                Exam Type <span className="text-rose-500">*</span>
              </Label>
              <Select value={examType} onValueChange={(v) => setExamType(v as ExamType)}>
                <SelectTrigger className="h-10 rounded-lg border-[#e8e2da] bg-white text-[13px] text-[#18202e] dark:border-[#1c2d3d] dark:bg-[#101820] dark:text-[#e2eaf4]">
                  <SelectValue placeholder="Select exam type..." />
                </SelectTrigger>
                <SelectContent className="rounded-[14px] border-[#e8e2da] bg-white dark:border-[#1c2d3d] dark:bg-[#101820]">
                  {EXAM_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Semester (auto-filled) */}
            <div className="space-y-1.5">
              <Label className="text-[12px] font-medium text-[#64748b] dark:text-[#6b8299]">Semester</Label>
              <Input
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                type="number"
                min={1}
                max={8}
                placeholder="Auto-filled from course"
                className="h-10 rounded-lg border-[#e8e2da] bg-white text-[13px] text-[#18202e] placeholder:text-[#a0aec0] dark:border-[#1c2d3d] dark:bg-[#101820] dark:text-[#e2eaf4]"
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[12px] font-medium text-[#64748b] dark:text-[#6b8299]">
                  Exam Date <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="date"
                  value={examDate}
                  onChange={(e) => handleExamDateChange(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="h-10 rounded-lg border-[#e8e2da] bg-white font-mono text-[13px] text-[#18202e] dark:border-[#1c2d3d] dark:bg-[#101820] dark:text-[#e2eaf4]"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[12px] font-medium text-[#64748b] dark:text-[#6b8299]">
                  Submission Deadline <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="date"
                  value={submissionDeadline}
                  onChange={(e) => setSubmissionDeadline(e.target.value)}
                  max={examDate}
                  className="h-10 rounded-lg border-[#e8e2da] bg-white font-mono text-[13px] text-[#18202e] dark:border-[#1c2d3d] dark:bg-[#101820] dark:text-[#e2eaf4]"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-col gap-2 sm:flex-row">
            <Button
              onClick={handleCreate}
              disabled={!canSubmit || isSubmitting}
              className="h-9 gap-2 rounded-[9px] border-0 text-[13px] font-medium text-white disabled:opacity-60"
              style={{ background: PRIMARY_GRADIENT }}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create &amp; Notify Teachers
            </Button>
            <Button
              variant="outline"
              onClick={() => { resetForm(); setCreateOpen(false); }}
              className="h-9 rounded-[9px] border-[#e8e2da] bg-white text-[13px] text-[#64748b] hover:bg-[#ede9e2] dark:border-[#1c2d3d] dark:bg-[#101820] dark:text-[#6b8299] dark:hover:bg-[#131c27]"
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </HodPageShell>
    </DashboardLayout>
  );
}

function SessionTable({
  sessions,
  onDelete,
  isPastSession = false,
}: {
  sessions: import('@/hooks/useHODExamSessions').DepartmentExamSession[];
  onDelete: (id: string) => Promise<boolean>;
  isPastSession?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#e8e2da] dark:border-[#1c2d3d] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8]">
            <th className="py-2.5 pr-4">Course</th>
            <th className="py-2.5 px-3">Type</th>
            <th className="py-2.5 px-3">Exam Date</th>
            <th className="py-2.5 px-3">Deadline</th>
            <th className="py-2.5 px-3">Submissions</th>
            <th className="py-2.5 pl-3 text-right">Status</th>
            {!isPastSession && <th className="py-2.5 pl-2 w-10" aria-label="Actions" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
          {sessions.map((session) => {
            const examLabel = session.examType
              .replace(/_/g, ' ')
              .replace(/\b\w/g, (l) => l.toUpperCase());
            const deadlinePassed = isDatePast(session.submissionDeadline);
            const daysLeft = differenceInDays(session.submissionDeadline, new Date());
            const showUrgent = !isPastSession && (deadlinePassed || (daysLeft >= 0 && daysLeft <= 3));
            const allSubmitted =
              session.totalTeachers > 0 && session.submittedCount >= session.totalTeachers;
            const pct =
              session.totalTeachers > 0
                ? Math.min(100, (session.submittedCount / session.totalTeachers) * 100)
                : 0;

            return (
              <tr
                key={session.id}
                className={`transition-colors hover:bg-[#ede9e2]/45 dark:hover:bg-[#131c27]/60 ${
                  isPastSession ? 'opacity-75' : ''
                }`}
              >
                <td className="py-3.5 pr-4">
                  <p className="font-medium text-[#18202e] dark:text-[#f1f5f9]">
                    {session.subjectName}
                  </p>
                  <p className="text-[11.5px] font-mono text-[#64748b] dark:text-[#94a3b8]">
                    {session.subjectCode} · Sem {session.semester}
                  </p>
                </td>
                <td className="py-3.5 px-3 text-[#475569] dark:text-[#cbd5e1] whitespace-nowrap">
                  {examLabel}
                </td>
                <td className="py-3.5 px-3 font-mono text-[12px] text-[#475569] dark:text-[#cbd5e1] whitespace-nowrap">
                  {format(session.examDate, 'dd MMM yyyy')}
                </td>
                <td className="py-3.5 px-3 whitespace-nowrap">
                  <span
                    className={`font-mono text-[12px] ${
                      deadlinePassed
                        ? 'text-rose-600 dark:text-rose-400 font-medium'
                        : showUrgent
                          ? 'text-amber-700 dark:text-amber-300 font-medium'
                          : 'text-[#475569] dark:text-[#cbd5e1]'
                    }`}
                  >
                    {format(session.submissionDeadline, 'dd MMM yyyy')}
                  </span>
                  {showUrgent && (
                    <span className="ml-2 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      {deadlinePassed ? 'Overdue' : `${daysLeft}d left`}
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-3 whitespace-nowrap">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[12px] tabular-nums text-[#18202e] dark:text-[#e2eaf4]">
                      {session.submittedCount}/{session.totalTeachers}
                    </span>
                    {session.totalTeachers > 0 && (
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#e8e2da] dark:bg-[#1c2d3d]">
                        <div
                          className={`h-full rounded-full ${allSubmitted ? 'bg-emerald-500' : 'bg-[#0d7a6b] dark:bg-[#2dd4bf]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                  <span
                    className={`text-[12px] font-semibold ${
                      isPastSession
                        ? 'text-[#64748b] dark:text-[#94a3b8]'
                        : 'text-[#065f46] dark:text-[#34d399]'
                    }`}
                  >
                    {isPastSession ? 'Past' : 'Active'}
                  </span>
                </td>
                {!isPastSession && (
                  <td className="py-3.5 pl-2 text-right">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Delete ${session.subjectName}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#94a3b8] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-xl border-[#e8e2da] bg-white dark:border-[#1c2d3d] dark:bg-[#101820]">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                            Delete this session?
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8]">
                            This will remove the exam session for {session.subjectName}. Teachers will no longer see it.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-lg border-[#e8e2da] bg-white text-[13px] text-[#475569] hover:bg-[#ede9e2] dark:border-[#1c2d3d] dark:bg-[#101820] dark:text-[#cbd5e1] dark:hover:bg-[#131c27]">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDelete(session.id)}
                            className="rounded-lg bg-rose-600 text-[13px] text-white hover:bg-rose-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function isDatePast(date: Date): boolean {
  return date.getTime() < Date.now();
}
