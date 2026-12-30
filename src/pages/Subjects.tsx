import { useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { useTeacherSubjects } from '@/hooks/useTeacherSubjects';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

type SortOrder = 'asc' | 'desc';

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6];

export default function Subjects() {
  const { subjects, isLoading, error } = useTeacherSubjects();
  const [selectedSemester, setSelectedSemester] = useState<number | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const filteredAndSortedSubjects = useMemo(() => {
    const filtered =
      selectedSemester === 'all'
        ? subjects
        : subjects.filter((subject) => subject.semester === selectedSemester);

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'asc') {
        if (a.semester !== b.semester) return a.semester - b.semester;
      } else {
        if (a.semester !== b.semester) return b.semester - a.semester;
      }
      return a.name.localeCompare(b.name);
    });
  }, [subjects, selectedSemester, sortOrder]);

  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="Teacher · Subjects"
        title={
          <>
            Assigned <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Subjects</em>
          </>
        }
        description="Review the subjects currently assigned to you."
      >
        <div className="space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0d7a6b] dark:text-[#2dd4bf]" />
              Loading subjects…
            </div>
          ) : error ? (
            <div className="border-l-2 border-rose-500 pl-4 py-2">
              <p className="text-[13.5px] font-semibold text-rose-700 dark:text-rose-400">
                Failed to load subjects
              </p>
              <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">{error}</p>
            </div>
          ) : subjects.length === 0 ? (
            <div className="border-y border-[#e8e2da] dark:border-[#1c2d3d] py-14 text-center">
              <p className="text-[14px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                No subjects assigned
              </p>
              <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-1">
                Contact your HOD if you should have subjects assigned.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
                <span className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] tabular-nums">
                  {filteredAndSortedSubjects.length} subject
                  {filteredAndSortedSubjects.length === 1 ? '' : 's'}
                </span>
                <div className="flex items-center gap-2.5">
                  <Select
                    value={selectedSemester === 'all' ? 'all' : String(selectedSemester)}
                    onValueChange={(value) =>
                      setSelectedSemester(value === 'all' ? 'all' : Number(value))
                    }
                  >
                    <SelectTrigger className="h-9 w-40 rounded-lg border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] text-[12.5px]">
                      <SelectValue placeholder="Semester" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Semesters</SelectItem>
                      {SEMESTER_OPTIONS.map((semester) => (
                        <SelectItem key={semester} value={String(semester)}>
                          Semester {semester}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={sortOrder}
                    onValueChange={(value) => setSortOrder(value as SortOrder)}
                  >
                    <SelectTrigger className="h-9 w-44 rounded-lg border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] text-[12.5px]">
                      <SelectValue placeholder="Sort order" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="desc">Semester Descending</SelectItem>
                      <SelectItem value="asc">Semester Ascending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {filteredAndSortedSubjects.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-[13.5px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                    No subjects found
                  </p>
                  <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-1">
                    Try changing the semester filter.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#e8e2da] dark:border-[#1c2d3d] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8]">
                        <th className="py-2.5 pr-4">Subject</th>
                        <th className="py-2.5 px-4">Code</th>
                        <th className="py-2.5 pl-4 text-right">Semester</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
                      {filteredAndSortedSubjects.map((subject) => (
                        <tr
                          key={subject.id}
                          className="transition-colors hover:bg-[#ede9e2]/45 dark:hover:bg-[#131c27]/60"
                        >
                          <td className="py-3.5 pr-4 font-medium text-[#18202e] dark:text-[#f1f5f9]">
                            {subject.name}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[12px] text-[#64748b] dark:text-[#94a3b8]">
                            {subject.code}
                          </td>
                          <td className="py-3.5 pl-4 text-right font-medium text-[#0d7a6b] dark:text-[#2dd4bf]">
                            Semester {subject.semester}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </HodPageShell>
    </DashboardLayout>
  );
}
