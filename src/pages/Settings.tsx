import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HodPageShell } from '@/components/layout/HodPageShell';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { openCookiePreferences } from '@/components/CookieConsent';
import { ChevronRight } from 'lucide-react';

export default function Settings() {
  const { profile } = useAuth();

  const roleLabel = useMemo(() => {
    switch (profile?.role) {
      case 'hod':
        return 'Head of Department';
      case 'teacher':
        return 'Teacher';
      case 'exam_cell':
        return 'Exam Cell Member';
      case 'admin':
        return 'Administrator';
      default:
        return 'Staff Member';
    }
  }, [profile?.role]);

  return (
    <DashboardLayout>
      <HodPageShell
        eyebrow="Account & Preferences"
        title={
          <>
            System <em className="not-italic text-[var(--accent-color,#0d7a6b)] dark:text-[#2dd4bf]">Settings</em>
          </>
        }
        description="Manage your account details, display appearance, keyboard shortcuts, and privacy preferences."
      >
        <div className="max-w-4xl space-y-10">
          {/* 1. Account */}
          <section>
            <div className="pb-3 border-b border-[#e8e2da] dark:border-[#1c2d3d] flex items-baseline justify-between gap-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Account
                </h2>
                <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                  Administrative identity assigned by the university.
                </p>
              </div>
              <Link
                to="/profile"
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4 shrink-0"
              >
                Edit profile
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <dl className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
              <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 py-3.5">
                <dt className="text-[#64748b] dark:text-[#94a3b8]">Full name</dt>
                <dd className="font-medium text-[#18202e] dark:text-[#f1f5f9]">
                  {profile?.full_name || '—'}
                </dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 py-3.5">
                <dt className="text-[#64748b] dark:text-[#94a3b8]">Official email</dt>
                <dd className="font-medium text-[#18202e] dark:text-[#f1f5f9]">
                  {profile?.email || '—'}
                </dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 py-3.5">
                <dt className="text-[#64748b] dark:text-[#94a3b8]">Role</dt>
                <dd className="font-medium text-[#18202e] dark:text-[#f1f5f9]">{roleLabel}</dd>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-1 py-3.5">
                <dt className="text-[#64748b] dark:text-[#94a3b8]">Department</dt>
                <dd className="font-medium text-[#18202e] dark:text-[#f1f5f9]">
                  {profile?.department_name || profile?.department_id || 'Institutional'}
                </dd>
              </div>
            </dl>
          </section>

          {/* 2. Appearance */}
          <section>
            <div className="pb-3 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
              <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                Appearance
              </h2>
              <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                Customize how the portal looks on your device.
              </p>
            </div>

            <div className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80">
              <div className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13.5px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                    Color mode
                  </p>
                  <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                    Switch between light and high-contrast dark mode.
                  </p>
                </div>
                <ThemeToggle />
              </div>

              <div className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13.5px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                    Accent color
                  </p>
                  <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                    Adjust highlight colors in your profile preferences.
                  </p>
                </div>
                <Link to="/profile" className="shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-lg border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] text-[12px] text-[#18202e] dark:text-[#e2eaf4]"
                  >
                    Customize
                  </Button>
                </Link>
              </div>
            </div>
          </section>

          {/* 3. Privacy & Storage */}
          <section>
            <div className="pb-3 border-b border-[#e8e2da] dark:border-[#1c2d3d]">
              <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                Privacy &amp; cookies
              </h2>
              <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                Control how browser storage and cookies are used for authentication and preferences.
              </p>
            </div>

            <div className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80">
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="max-w-xl">
                  <p className="text-[13.5px] font-medium text-[#18202e] dark:text-[#f1f5f9]">
                    Consent preferences
                  </p>
                  <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                    Strictly necessary session tokens remain active. Optional security, functional, and analytics categories can be updated anytime.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={openCookiePreferences}
                  className="h-8 px-4 rounded-lg text-[12.5px] font-medium text-white bg-[#0d7a6b] hover:bg-[#0b6a5e] shrink-0 self-start sm:self-auto"
                >
                  Manage cookies
                </Button>
              </div>
            </div>
          </section>

          {/* 4. Keyboard Shortcuts */}
          <section>
            <div className="pb-3 border-b border-[#e8e2da] dark:border-[#1c2d3d] flex items-baseline justify-between gap-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#18202e] dark:text-[#f1f5f9]">
                  Keyboard shortcuts
                </h2>
                <p className="text-[12.5px] text-[#64748b] dark:text-[#94a3b8] mt-0.5">
                  Move quickly between modules without leaving the keyboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-shortcuts'))}
                className="text-[12.5px] font-medium text-[#0d7a6b] dark:text-[#2dd4bf] hover:underline underline-offset-4 shrink-0"
              >
                View all shortcuts
              </button>
            </div>

            <div className="divide-y divide-[#e8e2da]/70 dark:divide-[#1c2d3d]/80 text-[13px]">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#475569] dark:text-[#cbd5e1]">Command palette &amp; search</span>
                <kbd className="rounded border border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] px-2 py-0.5 font-mono text-[11px] text-[#18202e] dark:text-[#e2eaf4]">
                  Ctrl + K
                </kbd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#475569] dark:text-[#cbd5e1]">Shortcuts cheatsheet</span>
                <kbd className="rounded border border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] px-2 py-0.5 font-mono text-[11px] text-[#18202e] dark:text-[#e2eaf4]">
                  Shift + /
                </kbd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-4">
                <span className="text-[#475569] dark:text-[#cbd5e1]">Direct page navigation</span>
                <kbd className="rounded border border-[#e8e2da] dark:border-[#1c2d3d] bg-white dark:bg-[#101820] px-2 py-0.5 font-mono text-[11px] text-[#18202e] dark:text-[#e2eaf4]">
                  Shift + Key
                </kbd>
              </div>
            </div>
          </section>
        </div>
      </HodPageShell>
    </DashboardLayout>
  );
}
