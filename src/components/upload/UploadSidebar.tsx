import { DeadlineTimer } from '@/components/dashboard/DeadlineTimer';

interface UploadSidebarProps {
  deadline: Date;
}

export function UploadSidebar({ deadline }: UploadSidebarProps) {
  return (
    <div className="space-y-7">
      {/* Deadline */}
      <DeadlineTimer deadline={deadline} label="Submission Deadline" />

      {/* Security Info */}
      <section className="space-y-2.5">
        <h3 className="text-[14px] font-semibold text-[#18202e] dark:text-[#f1f5f9] pb-2 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
          Security Features
        </h3>
        <ul className="space-y-2 text-[12.5px] text-[#475569] dark:text-[#b2c2d3]">
          <li>Secure storage with access control</li>
          <li>No direct file URL access</li>
          <li>Auto-lock after deadline</li>
        </ul>
      </section>

      {/* Guidelines */}
      <section className="space-y-2.5">
        <h4 className="text-[14px] font-semibold text-[#18202e] dark:text-[#f1f5f9] pb-2 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
          Guidelines
        </h4>
        <ul className="space-y-1.5 text-[12.5px] text-[#475569] dark:text-[#b2c2d3] list-disc pl-4">
          <li>Include clear instructions for students</li>
          <li>Verify question count and marks</li>
          <li>Check for typos and formatting</li>
          <li>Ensure PDF is not password protected</li>
          <li>Upload before deadline to avoid issues</li>
        </ul>
      </section>
    </div>
  );
}
