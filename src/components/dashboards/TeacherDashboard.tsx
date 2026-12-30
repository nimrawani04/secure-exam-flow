import { useAuth } from '@/contexts/AuthContext';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { DeadlineTimer } from '@/components/dashboard/DeadlineTimer';
import { useTeacherPapers } from '@/hooks/useTeacherPapers';
import { EXAM_TYPE_LABELS } from '@/types';
import { Link } from 'react-router-dom';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}

export function TeacherDashboard() {
  const { profile } = useAuth();
  const { papers, isLoading, error } = useTeacherPapers();

  const stats = {
    total: papers.length,
    pending: papers.filter((p) => p.status === 'pending_review').length,
  };

  const firstName = profile?.full_name?.split(' ')[0] || 'Teacher';
  const now = new Date();
  const upcoming = papers
    .map((paper) => ({
      deadline: paper.deadline,
      label: `${paper.subjectName} - ${EXAM_TYPE_LABELS[paper.examType] || paper.examType}`,
    }))
    .filter((item) => item.deadline.getTime() > now.getTime())
    .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())[0];

  return (
    <HodPageShell
      eyebrow={`Good ${greeting()}, ${firstName}`}
      title={
        <>
          Teacher <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Dashboard</em>
        </>
      }
      description="Manage your exam papers and track submission status."
      actions={
        <div className="flex items-center gap-5 shrink-0">
          <Link
            to="/upload"
            className="text-[13px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4 transition-colors"
          >
            Upload Paper
          </Link>
          <span className="h-3.5 w-px bg-[#d6cfc5] dark:bg-[#243447]" aria-hidden="true" />
          <Link
            to="/submissions"
            className="text-[13px] font-medium text-[#18202e] dark:text-[#e2eaf4] hover:text-[#0d7a6b] dark:hover:text-[#2dd4bf] hover:underline underline-offset-4 transition-colors"
          >
            My Submissions
          </Link>
        </div>
      }
    >
      <div className="space-y-8">
        {/* Stat strip — matches HOD dashboard exactly */}
        <div className="grid grid-cols-2 border-y border-[#e8e2da] dark:border-[#1c2d3d]">
          <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5 border-r border-[#e8e2da] dark:border-[#1c2d3d]">
            <span className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
              Total Submissions
            </span>
            <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#0d7a6b] dark:text-[#2dd4bf]">
              {stats.total}
            </span>
          </div>
          <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5">
            <span className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
              Pending Review
            </span>
            <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#92400e] dark:text-[#fbbf24]">
              {stats.pending}
            </span>
          </div>
        </div>

        {/* Two-column content — flat hairline layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 items-start">
          {/* Recent Submissions */}
          <section className="min-w-0">
            <div className="pb-2.5 border-b border-[#e8e2da] dark:border-[#1c2d3d] flex items-baseline justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                Recent submissions
              </h2>
              <Link
                to="/submissions"
                className="text-[12.5px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4"
              >
                View all
              </Link>
            </div>

            {isLoading ? (
              <div className="py-10 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                Loading your submissions…
              </div>
            ) : error ? (
              <div className="py-8 text-[13px] text-rose-700 dark:text-rose-400">
                {error}
              </div>
            ) : papers.length === 0 ? (
              <div className="py-12 text-center border-b border-[#e8e2da] dark:border-[#1c2d3d]">
                <p className="text-[14px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                  No submissions yet
                </p>
                <p className="mt-1 text-[12.5px] text-[#64748b] dark:text-[#94a3b8]">
                  Upload your first paper to start the review process.
                </p>
                <Link
                  to="/upload"
                  className="inline-block mt-3 text-[13px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4"
                >
                  Upload Paper
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80">
                {papers.map((paper) => (
                  <div
                    key={paper.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors hover:bg-[#ede9e2]/35 dark:hover:bg-[#131c27]/45 px-1"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#18202e] dark:text-[#f1f5f9] truncate">
                        {paper.subjectName}{' '}
                        <span className="font-mono text-[12px] font-normal text-[#64748b] dark:text-[#94a3b8]">
                          {paper.subjectCode}
                        </span>
                      </p>
                      <p className="text-[12px] text-[#64748b] dark:text-[#b2c2d3] mt-0.5">
                        {EXAM_TYPE_LABELS[paper.examType] || paper.examType} · Set {paper.setName} · v{paper.version}
                      </p>
                    </div>
                    <span className="text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8] shrink-0">
                      {paper.uploadedAt.toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Side Column — flat sections */}
          <aside className="space-y-8">
            <section>
              <div className="pb-2.5 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
                <h3 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Next deadline
                </h3>
              </div>
              <div className="pt-3">
                {upcoming ? (
                  <DeadlineTimer deadline={upcoming.deadline} label={upcoming.label} />
                ) : (
                  <p className="text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                    No upcoming deadlines yet.
                  </p>
                )}
              </div>
            </section>

            <section>
              <div className="pb-2.5 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
                <h3 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Quick actions
                </h3>
              </div>
              <div className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
                <Link
                  to="/upload"
                  className="block py-2.5 font-medium text-[#18202e] dark:text-[#e2eaf4] hover:text-[#0d7a6b] dark:hover:text-[#2dd4bf] transition-colors"
                >
                  Upload new paper
                </Link>
                <Link
                  to="/submissions"
                  className="block py-2.5 font-medium text-[#18202e] dark:text-[#e2eaf4] hover:text-[#0d7a6b] dark:hover:text-[#2dd4bf] transition-colors"
                >
                  View all submissions
                </Link>
                <Link
                  to="/subjects"
                  className="block py-2.5 font-medium text-[#18202e] dark:text-[#e2eaf4] hover:text-[#0d7a6b] dark:hover:text-[#2dd4bf] transition-colors"
                >
                  Assigned subjects
                </Link>
              </div>
            </section>

            <p className="text-[12px] leading-relaxed text-[#64748b] dark:text-[#94a3b8] border-l-2 border-[#0d7a6b]/40 dark:border-[#2dd4bf]/40 pl-3">
              Upload either a Single paper or two papers as Paper 1 and Paper 2. Only PDFs are accepted.
            </p>
          </aside>
        </div>
      </div>
    </HodPageShell>
  );
}
