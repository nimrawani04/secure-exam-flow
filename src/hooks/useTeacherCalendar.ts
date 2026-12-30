import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/integrations/supabase/types';

type ExamType = Database['public']['Enums']['exam_type'];
type PaperStatus = Database['public']['Enums']['paper_status'];

export type TeacherSessionStatus = 'pending' | 'submitted';

export interface TeacherCalendarEvent {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  examType: ExamType;
  semester: number;
  examDate: Date;
  submissionDeadline: Date;
  status: TeacherSessionStatus;
  paperId?: string;
}

function deriveStatus(paperStatus?: PaperStatus | null): TeacherSessionStatus {
  if (!paperStatus) return 'pending';
  if (paperStatus === 'draft') return 'pending';
  return 'submitted';
}

export function useTeacherCalendar() {
  const { user } = useAuth();
  const userId = user?.id;
  const [events, setEvents] = useState<TeacherCalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    if (!userId) {
      setEvents([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      const { data: assignments } = await supabase
        .from('teacher_subjects')
        .select('subject_id')
        .eq('teacher_id', userId);

      const subjectIds = (assignments || []).map((a) => a.subject_id);
      if (subjectIds.length === 0) {
        setEvents([]);
        setIsLoading(false);
        return;
      }

      const [sessionsRes, papersRes] = await Promise.all([
        supabase
          .from('department_exam_sessions')
          .select(`
            id,
            subject_id,
            exam_type,
            semester,
            exam_date,
            submission_deadline,
            status,
            subjects!inner (name, code)
          `)
          .in('subject_id', subjectIds)
          .eq('status', 'active')
          .order('exam_date', { ascending: true }),
        supabase
          .from('exam_papers')
          .select('id, subject_id, status, version')
          .in('subject_id', subjectIds)
          .eq('uploaded_by', userId)
          .order('version', { ascending: false }),
      ]);

      if (sessionsRes.error) {
        console.error('Error fetching teacher calendar:', sessionsRes.error);
        setEvents([]);
        setIsLoading(false);
        return;
      }

      // Build map of latest paper per subject (1 batch query instead of N queries)
      const latestPaperBySubject = new Map<string, { id: string; status: PaperStatus }>();
      for (const p of papersRes.data || []) {
        if (!latestPaperBySubject.has(p.subject_id)) {
          latestPaperBySubject.set(p.subject_id, { id: p.id, status: p.status });
        }
      }

      const mapped: TeacherCalendarEvent[] = (sessionsRes.data || []).map((s) => {
        const latestPaper = latestPaperBySubject.get(s.subject_id);
        return {
          id: s.id,
          subjectId: s.subject_id,
          subjectName: (s.subjects as any)?.name || 'Unknown',
          subjectCode: (s.subjects as any)?.code || '',
          examType: s.exam_type,
          semester: s.semester,
          examDate: new Date(s.exam_date),
          submissionDeadline: new Date(s.submission_deadline),
          status: deriveStatus(latestPaper?.status),
          paperId: latestPaper?.id,
        };
      });

      setEvents(mapped);
    } catch (err) {
      console.error('Error in useTeacherCalendar:', err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, isLoading, refetch: fetchEvents };
}
