import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ShieldCheck, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

const STORAGE_KEY = 'secure_exam_cookie_consent';

export interface CookiePreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  security: boolean;
}

const defaultPreferences: CookiePreferences = {
  necessary: true,
  functional: true,
  analytics: false,
  security: true,
};

export const openCookiePreferences = () => {
  window.dispatchEvent(new CustomEvent('open-cookie-preferences'));
};

export function CookieConsent() {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [expandedKey, setExpandedKey] = useState<keyof CookiePreferences | null>(null);
  const [preferences, setPreferences] = useState<CookiePreferences>(defaultPreferences);

  const activeCount = [
    true,
    preferences.security,
    preferences.functional,
    preferences.analytics,
  ].filter(Boolean).length;

  const toggleExpand = (key: keyof CookiePreferences) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  useEffect(() => {
    const handleOpenModal = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.preferences) {
            setPreferences(parsed.preferences);
          }
        }
      } catch {
        // Fall back to current state
      }
      setShowCustomize(true);
    };

    window.addEventListener('open-cookie-preferences', handleOpenModal);

    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setPreferences(parsed.preferences || defaultPreferences);
        setIsOpen(false);
      } else {
        timer = setTimeout(() => setIsOpen(true), 500);
      }
    } catch {
      setIsOpen(true);
    }

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('open-cookie-preferences', handleOpenModal);
    };
  }, []);

  const saveConsent = (prefs: CookiePreferences, status: 'all' | 'rejected' | 'customized') => {
    const payload = {
      status,
      preferences: prefs,
      timestamp: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      window.dispatchEvent(new CustomEvent('cookie-consent-updated', { detail: payload }));
    } catch (e) {
      console.warn('Could not save cookie consent to localStorage:', e);
    }
    setPreferences(prefs);
    setIsOpen(false);
    setShowCustomize(false);

    if (status === 'all') {
      toast.success('All cookies accepted');
    } else if (status === 'rejected') {
      toast.info('Optional cookies declined');
    } else {
      toast.success('Cookie preferences updated');
    }
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      functional: true,
      analytics: true,
      security: true,
    };
    saveConsent(allAccepted, 'all');
  };

  const handleRejectAll = () => {
    const onlyEssential: CookiePreferences = {
      necessary: true,
      functional: false,
      analytics: false,
      security: false,
    };
    saveConsent(onlyEssential, 'rejected');
  };

  const handleSaveCustom = () => {
    saveConsent(
      {
        ...preferences,
        necessary: true,
      },
      'customized'
    );
  };

  return (
    <>
      {/* Floating Cookie Consent Notice */}
      {isOpen && (
        <aside
          role="region"
          aria-label="Cookie consent banner"
          className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:right-6 sm:left-auto sm:w-[410px] z-50 animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md shadow-[0_20px_50px_-12px_rgba(15,23,42,0.28)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] ring-1 ring-slate-900/5 dark:ring-white/10 text-slate-900 dark:text-slate-100 font-sans">
            {/* Subtle top accent bar */}
            <div className="h-[2.5px] w-full bg-gradient-to-r from-slate-900 via-slate-600 to-slate-300 dark:from-slate-100 dark:via-slate-400 dark:to-slate-700" />

            <div className="p-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900/5 dark:bg-white/10 ring-1 ring-slate-900/10 dark:ring-white/15 text-slate-800 dark:text-slate-200">
                  <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Privacy &amp; Storage
                  </p>
                  <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 tracking-tight leading-snug mt-0.5">
                    Cookie Preferences
                  </h2>
                </div>
              </div>

              <p className="text-[12.5px] leading-[1.6] text-slate-600 dark:text-slate-400 mt-3">
                We use essential cookies and browser storage to maintain secure authentication, protect exam workflows, and remember your display preferences.
              </p>

              <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomize(true)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400 rounded-md py-1 px-1.5 -ml-1.5"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Customize</span>
                </button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRejectAll}
                    className="h-8 px-3 text-[12px] font-medium text-slate-700 dark:text-slate-300 border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors focus-visible:ring-slate-900"
                  >
                    Reject optional
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAcceptAll}
                    className="h-8 px-3.5 text-[12px] font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-lg transition-all shadow-sm active:scale-[0.98] focus-visible:ring-slate-900"
                  >
                    Accept all
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Cookie Preferences Dialog */}
      <Dialog open={showCustomize} onOpenChange={setShowCustomize}>
        <DialogContent
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="sm:max-w-[500px] p-0 gap-0 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0f172a] shadow-[0_32px_80px_-20px_rgba(15,23,42,0.32)] dark:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.75)] overflow-hidden font-sans"
          aria-describedby="cookie-preferences-description"
        >
          {/* Editorial Header */}
          <DialogHeader className="px-7 pt-6 pb-4 text-left space-y-0">
            <div className="flex items-center justify-between gap-4 pr-6">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                Privacy Controls
              </p>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1" aria-hidden="true">
                  {[0, 1, 2, 3].map((idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-200 ${
                        idx < activeCount
                          ? 'bg-slate-900 dark:bg-slate-100'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </span>
                {activeCount}/4 active
              </span>
            </div>
            <DialogTitle className="font-serif text-[26px] font-normal tracking-[-0.02em] text-slate-900 dark:text-slate-100 leading-tight mt-2">
              Cookie <span className="italic">preferences</span>
            </DialogTitle>
            <DialogDescription
              id="cookie-preferences-description"
              className="text-[13px] leading-relaxed text-slate-500 dark:text-slate-400 mt-1.5"
            >
              Control what this platform stores in your browser. Essential storage stays active to keep examination workflows secure.
            </DialogDescription>
          </DialogHeader>

          {/* Clean Borderless Accordion Rows */}
          <div className="px-7 divide-y divide-slate-200/70 dark:divide-slate-800/80 border-t border-b border-slate-200/70 dark:border-slate-800/80">
            {[
              {
                key: 'necessary' as keyof CookiePreferences,
                title: 'Strictly necessary',
                summary: 'Authentication, encrypted sessions, and secure routing.',
                detail:
                  'Maintains your signed-in state, CSRF tokens, and role-based access permissions across the examination portal. Required for the platform to function.',
                locked: true,
              },
              {
                key: 'security' as keyof CookiePreferences,
                title: 'Security & protection',
                summary: 'Token validation and request integrity monitoring.',
                detail:
                  'Helps detect anomalous requests, validate session integrity, and safeguard confidential question papers and user accounts.',
                locked: false,
              },
              {
                key: 'functional' as keyof CookiePreferences,
                title: 'Functional & preferences',
                summary: 'Display theme, session filters, and layout memory.',
                detail:
                  'Remembers your chosen light/dark appearance, selected academic session, and table view settings between visits.',
                locked: false,
              },
              {
                key: 'analytics' as keyof CookiePreferences,
                title: 'Analytics & performance',
                summary: 'Anonymous latency and responsiveness diagnostics.',
                detail:
                  'Collects aggregated, non-identifying performance metrics to help diagnose slow pages and improve overall reliability.',
                locked: false,
              },
            ].map((item) => {
              const isExpanded = expandedKey === item.key;
              const isChecked = item.locked ? true : preferences[item.key];

              return (
                <div key={item.key} className="py-3.5 transition-colors">
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.key)}
                      className="group flex-1 min-w-0 text-left focus-visible:outline-none"
                      aria-expanded={isExpanded}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-medium text-slate-900 dark:text-slate-100 group-hover:text-slate-700 dark:group-hover:text-white transition-colors">
                          {item.title}
                        </span>
                        {item.locked && (
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-emerald-700 dark:text-emerald-400">
                            Required
                          </span>
                        )}
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                            isExpanded ? 'rotate-180 text-slate-600 dark:text-slate-300' : 'group-hover:text-slate-600 dark:group-hover:text-slate-300'
                          }`}
                        />
                      </div>
                      <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {item.summary}
                      </p>
                    </button>

                    <Switch
                      id={`cookie-${item.key}`}
                      checked={isChecked}
                      disabled={item.locked}
                      onCheckedChange={(checked) =>
                        !item.locked &&
                        setPreferences((p) => ({ ...p, [item.key]: checked }))
                      }
                      aria-label={item.locked ? `${item.title} (Required)` : item.title}
                      className={`shrink-0 focus-visible:ring-2 focus-visible:ring-slate-900/20 focus-visible:ring-offset-2 ${
                        item.locked
                          ? 'data-[state=checked]:bg-emerald-600 dark:data-[state=checked]:bg-emerald-500 disabled:opacity-75'
                          : 'data-[state=checked]:bg-slate-900 dark:data-[state=checked]:bg-slate-100'
                      }`}
                    />
                  </div>

                  {isExpanded && (
                    <p className="text-[12px] leading-[1.6] text-slate-600 dark:text-slate-400 mt-2.5 pl-3 border-l-2 border-slate-200 dark:border-slate-700 animate-in fade-in slide-in-from-top-1 duration-150">
                      {item.detail}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Minimalist Modern Footer */}
          <div className="px-7 py-4 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 text-[12px] font-medium">
              <button
                type="button"
                onClick={handleRejectAll}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:underline underline-offset-4"
              >
                Reject optional
              </button>
              <span className="h-3 w-px bg-slate-300/80 dark:bg-slate-700" aria-hidden="true" />
              <button
                type="button"
                onClick={handleAcceptAll}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:underline underline-offset-4"
              >
                Accept all
              </button>
            </div>

            <Button
              type="button"
              size="sm"
              onClick={handleSaveCustom}
              className="h-9 px-5 text-[12.5px] font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-full transition-all shadow-sm active:scale-[0.98] focus-visible:ring-slate-900/20"
            >
              Save preferences
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
