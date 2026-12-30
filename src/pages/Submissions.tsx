import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTeacherPapers, TeacherPaper } from '@/hooks/useTeacherPapers';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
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
import { EXAM_TYPE_LABELS } from '@/types';

function PaperRow({ paper, onRollback }: { paper: TeacherPaper; onRollback?: (id: string) => void }) {
  const isPending = paper.status === 'pending_review';
  const isDraft = paper.status === 'draft';

  return (
    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors hover:bg-[#ede9e2]/35 dark:hover:bg-[#131c27]/45 px-1">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2 flex-wrap">
          <h3 className="text-[14.5px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
            {paper.subjectName}
          </h3>
          <span className="font-mono text-[12px] text-[#64748b] dark:text-[#94a3b8]">
            {paper.subjectCode}
          </span>
          {isPending && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#92400e] dark:text-[#fbbf24]">
              Pending
            </span>
          )}
          {isDraft && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-rose-700 dark:text-rose-400">
              Cancelled
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[12.5px] text-[#64748b] dark:text-[#b2c2d3]">
          {EXAM_TYPE_LABELS[paper.examType]} · Set {paper.setName} · v{paper.version} · Uploaded{' '}
          {paper.uploadedAt.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {isDraft && (
          <Link
            to="/upload"
            className="text-[12.5px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4"
          >
            Upload New Paper
          </Link>
        )}
        {isPending && onRollback && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="text-[12.5px] font-medium text-rose-700 dark:text-rose-400 hover:underline underline-offset-4"
              >
                Cancel Paper
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-xl border-[#e8e2da] bg-white dark:border-[#1c2d3d] dark:bg-[#101820]">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Cancel this submission?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-[12.5px] text-[#64748b] dark:text-[#b2c2d3]">
                  This will withdraw <strong>{paper.subjectName} ({paper.setName})</strong> from review and move it back to draft.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-lg border-[#e8e2da] dark:border-[#1c2d3d]">
                  Keep Submitted
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onRollback(paper.id)}
                  className="rounded-lg bg-rose-600 text-white hover:bg-rose-700"
                >
                  Yes, Cancel Paper
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}

export default function Submissions() {
  const { papers, isLoading, error, refetch } = useTeacherPapers();
  const [activeTab, setActiveTab] = useState('all');

  const handleRollback = async (paperId: string) => {
    try {
      const { error: updateError } = await supabase
        .from('exam_papers')
        .update({ status: 'draft' as any })
        .eq('id', paperId);

      if (updateError) {
        toast.error('Failed to cancel paper: ' + updateError.message);
        return;
      }

      toast.success('Paper cancelled and moved back to draft. You can now upload a replacement.');
      refetch();
    } catch {
      toast.error('An unexpected error occurred');
    }
  };

  const filteredPapers = papers.filter((paper) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return paper.status === 'pending_review';
    if (activeTab === 'draft') return paper.status === 'draft';
    return true;
  });

  const stats = {
    total: papers.length,
    pending: papers.filter((p) => p.status === 'pending_review').length,
    draft: papers.filter((p) => p.status === 'draft').length,
  };

  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="Teacher · Submissions"
        title={
          <>
            My <em className="not-italic text-[#0d7a6b] dark:text-[#2dd4bf]">Submissions</em>
          </>
        }
        description="Track your uploaded exam papers and review status."
        actions={
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={refetch}
              className="text-[13px] font-medium text-[#64748b] dark:text-[#b2c2d3] hover:text-[#18202e] dark:hover:text-[#f1f5f9] hover:underline underline-offset-4"
            >
              Refresh
            </button>
            <span className="h-3.5 w-px bg-[#d6cfc5] dark:bg-[#243447]" aria-hidden="true" />
            <Link
              to="/upload"
              className="text-[13px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4"
            >
              Upload Paper
            </Link>
          </div>
        }
      >
        <div className="space-y-6">
          {/* Stat strip — matches HOD dashboard */}
          <div className="grid grid-cols-3 border-y border-[#e8e2da] dark:border-[#1c2d3d] divide-x divide-[#e8e2da] dark:divide-[#1c2d3d]">
            <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
                Total
              </span>
              <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#0d7a6b] dark:text-[#2dd4bf]">
                {stats.total}
              </span>
            </div>
            <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
                Pending Review
              </span>
              <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#92400e] dark:text-[#fbbf24]">
                {stats.pending}
              </span>
            </div>
            <div className="flex flex-col gap-1 px-4 sm:px-5 py-3.5">
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748b] dark:text-[#b2c2d3]">
                Cancelled
              </span>
              <span className="font-sans text-[28px] sm:text-[32px] font-semibold leading-tight tabular-nums text-[#9f1239] dark:text-[#fb7185]">
                {stats.draft}
              </span>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-auto w-full justify-start gap-2 rounded-none border-b border-[#e8e2da] dark:border-[#1c2d3d] bg-transparent p-0">
              <TabsTrigger
                value="all"
                className="rounded-none border-b-2 border-transparent px-3 pb-2.5 pt-2 text-[13px] font-medium text-[#64748b] dark:text-[#b2c2d3] data-[state=active]:border-[#0d7a6b] dark:data-[state=active]:border-[#2dd4bf] data-[state=active]:bg-transparent data-[state=active]:text-[#0d7a6b] dark:data-[state=active]:text-[#2dd4bf] data-[state=active]:shadow-none"
              >
                All ({stats.total})
              </TabsTrigger>
              <TabsTrigger
                value="pending"
                className="rounded-none border-b-2 border-transparent px-3 pb-2.5 pt-2 text-[13px] font-medium text-[#64748b] dark:text-[#b2c2d3] data-[state=active]:border-[#0d7a6b] dark:data-[state=active]:border-[#2dd4bf] data-[state=active]:bg-transparent data-[state=active]:text-[#0d7a6b] dark:data-[state=active]:text-[#2dd4bf] data-[state=active]:shadow-none"
              >
                Pending ({stats.pending})
              </TabsTrigger>
              <TabsTrigger
                value="draft"
                className="rounded-none border-b-2 border-transparent px-3 pb-2.5 pt-2 text-[13px] font-medium text-[#64748b] dark:text-[#b2c2d3] data-[state=active]:border-[#0d7a6b] dark:data-[state=active]:border-[#2dd4bf] data-[state=active]:bg-transparent data-[state=active]:text-[#0d7a6b] dark:data-[state=active]:text-[#2dd4bf] data-[state=active]:shadow-none"
              >
                Cancelled ({stats.draft})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#0d7a6b] dark:text-[#2dd4bf]" />
                  Loading submissions…
                </div>
              ) : error ? (
                <div className="py-10 text-center">
                  <p className="text-[14px] font-medium text-rose-700 dark:text-rose-400">
                    Failed to load submissions
                  </p>
                  <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-1">{error}</p>
                  <Button variant="outline" size="sm" onClick={refetch} className="mt-3">
                    Try Again
                  </Button>
                </div>
              ) : filteredPapers.length === 0 ? (
                <div className="border-b border-[#e8e2da] dark:border-[#1c2d3d] py-14 text-center">
                  <p className="text-[14px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                    No submissions found
                  </p>
                  <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-1">
                    {activeTab === 'all'
                      ? "You haven't uploaded any papers yet."
                      : `No ${activeTab === 'draft' ? 'cancelled' : activeTab} papers found.`}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#e8e2da]/80 dark:divide-[#1c2d3d]/80">
                  {filteredPapers.map((paper) => (
                    <PaperRow key={paper.id} paper={paper} onRollback={handleRollback} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </HodPageShell>
    </DashboardLayout>
  );
}
