import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { useHODPapers } from '@/hooks/useHODPapers';
import { Loader2 } from 'lucide-react';
import { EXAM_TYPE_LABELS } from '@/types';

const statusMeta: Record<string, { label: string; text: string }> = {
  locked: {
    label: 'Locked',
    text: 'text-[#065f46] dark:text-[#34d399]',
  },
  resubmission_requested: {
    label: 'Resubmission',
    text: 'text-[#92400e] dark:text-[#fbbf24]',
  },
};

export default function ApprovedPapers() {
  const { papers, isLoading, error, refetch } = useHODPapers();

  const approvedPapers = papers.filter(
    (paper) =>
      (paper.status === 'locked' || paper.status === 'resubmission_requested') && paper.isSelected
  );
  const lockedCount = approvedPapers.filter((p) => p.status === 'locked').length;
  const resubCount = approvedPapers.filter((p) => p.status === 'resubmission_requested').length;

  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="HOD · Approved"
        title={
          <>
            Approved <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Papers</em>
          </>
        }
        description="Selected and locked papers ready for the examination."
        actions={
          <button
            type="button"
            onClick={refetch}
            className="inline-flex h-8 items-center justify-center rounded-lg border border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] px-4 text-[12.5px] font-medium text-[#18202e] dark:text-[#e2eaf4] transition-colors hover:bg-[#ede9e2] dark:hover:bg-[#131c27]"
          >
            Refresh
          </button>
        }
      >
        <div className="space-y-6">
          {/* Clean hairline summary bar */}
          {!isLoading && !error && approvedPapers.length > 0 && (
            <div className="grid grid-cols-3 border-y border-[#e8e2da] dark:border-[#1c2d3d] divide-x divide-[#e8e2da] dark:divide-[#1c2d3d]">
              <div className="px-4 py-3 text-[13px] text-[#475569] dark:text-[#b2c2d3]">
                Total:{' '}
                <span className="font-bold tabular-nums text-[#18202e] dark:text-[#f1f5f9]">
                  {approvedPapers.length}
                </span>
              </div>
              <div className="px-4 py-3 text-[13px] text-[#475569] dark:text-[#b2c2d3]">
                Locked:{' '}
                <span className="font-bold tabular-nums text-[#065f46] dark:text-[#34d399]">
                  {lockedCount}
                </span>
              </div>
              <div className="px-4 py-3 text-[13px] text-[#475569] dark:text-[#b2c2d3]">
                Resubmission:{' '}
                <span className="font-bold tabular-nums text-[#92400e] dark:text-[#fbbf24]">
                  {resubCount}
                </span>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-[#64748b] dark:text-[#94a3b8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0d7a6b] dark:text-[#2dd4bf]" />
              <span className="text-[13px]">Loading approved papers…</span>
            </div>
          ) : error ? (
            <div className="border-l-2 border-rose-500 pl-4 py-2">
              <p className="text-[13px] font-semibold text-rose-700 dark:text-rose-300">
                Failed to load approved papers
              </p>
              <p className="mt-0.5 text-[12.5px] text-rose-600/80 dark:text-rose-300/80">{error}</p>
            </div>
          ) : approvedPapers.length === 0 ? (
            <div className="border-y border-[#e8e2da] dark:border-[#1c2d3d] py-14 text-center">
              <p className="text-[14px] font-medium text-[#18202e] dark:text-[#e2eaf4]">
                No approved papers yet
              </p>
              <p className="mt-1 text-[12.5px] text-[#64748b] dark:text-[#94a3b8]">
                Papers appear here once they are selected and locked.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e8e2da] dark:border-[#1c2d3d] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748b] dark:text-[#94a3b8]">
                    <th className="py-2.5 pr-4">Subject</th>
                    <th className="py-2.5 px-4">Code</th>
                    <th className="py-2.5 px-4">Exam Type</th>
                    <th className="py-2.5 px-4">Set</th>
                    <th className="py-2.5 px-4">Version</th>
                    <th className="py-2.5 pl-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
                  {approvedPapers.map((paper) => {
                    const st = statusMeta[paper.status] ?? statusMeta.locked;
                    return (
                      <tr
                        key={paper.id}
                        className="transition-colors hover:bg-[#ede9e2]/45 dark:hover:bg-[#131c27]/60"
                      >
                        <td className="py-3.5 pr-4 font-medium text-[#18202e] dark:text-[#f1f5f9]">
                          {paper.subjectName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#64748b] dark:text-[#94a3b8]">
                          {paper.subjectCode}
                        </td>
                        <td className="py-3.5 px-4 text-[#475569] dark:text-[#cbd5e1]">
                          {EXAM_TYPE_LABELS[paper.examType]}
                        </td>
                        <td className="py-3.5 px-4 text-[#475569] dark:text-[#cbd5e1]">
                          Set {paper.setName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[12px] text-[#64748b] dark:text-[#94a3b8]">
                          v{paper.version}
                        </td>
                        <td className={`py-3.5 pl-4 text-right font-semibold ${st.text}`}>
                          {st.label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </HodPageShell>
    </DashboardLayout>
  );
}
