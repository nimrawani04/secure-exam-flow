import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import UploadPaper from "./pages/UploadPaper";
import Submissions from "./pages/Submissions";
import Review from "./pages/Review";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Department from "./pages/Department";
import Subjects from "./pages/Subjects";
import ApprovedPapers from "./pages/ApprovedPapers";
import HODExamSessions from "./pages/HODExamSessions";
import HODCalendar from "./pages/HODCalendar";
import TeacherCalendar from "./pages/TeacherCalendar";
import DatesheetManagement from "./pages/DatesheetManagement";
import ExaminerPanels from "./pages/ExaminerPanels";
import HODSubjects from "./pages/HODSubjects";
import { applyStoredAccent, applyInitialTheme } from "./lib/theme";
import { DeepLinkHandler } from "./components/DeepLinkHandler";
import { CookieConsent } from "./components/CookieConsent";
import { ErrorBoundary } from "./components/ErrorBoundary";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => {
  useEffect(() => {
    applyInitialTheme();
    applyStoredAccent();
  }, []);

  return (
    <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <CookieConsent />
          <BrowserRouter>
            <DeepLinkHandler />
            <Routes>
              <Route path="/" element={<Landing />} />
              {/* Legacy auth endpoints — single entry point is now / */}
              <Route path="/auth" element={<Navigate to="/" replace />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/upload" element={<UploadPaper />} />
              <Route path="/submissions" element={<Submissions />} />
              <Route path="/review" element={<Review />} />
              {/* Placeholder routes */}
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/department" element={<Department />} />
              <Route path="/hod/alerts" element={<Dashboard />} />
              <Route path="/hod/sessions" element={<HODExamSessions />} />
              <Route path="/hod/calendar" element={<HODCalendar />} />
              <Route path="/approved" element={<ApprovedPapers />} />
              <Route path="/teacher/calendar" element={<TeacherCalendar />} />
              <Route path="/calendar" element={<TeacherCalendar />} />

              <Route path="/hod/panels" element={<ExaminerPanels />} />
              <Route path="/hod/subjects" element={<HODSubjects />} />
              <Route path="/exam-cell/panels" element={<ExaminerPanels />} />
              <Route path="/exam-cell/datesheets" element={<DatesheetManagement />} />
              <Route path="/exam-cell/sessions" element={<Dashboard />} />
              <Route path="/exam-cell/alerts" element={<Dashboard />} />
              <Route path="/inbox" element={<Dashboard />} />
              <Route path="/archive" element={<Dashboard />} />
              <Route path="/admin/users" element={<Dashboard />} />
              <Route path="/admin/departments" element={<Dashboard />} />
              <Route path="/admin/audit" element={<Dashboard />} />
              <Route path="/admin/broadcasts" element={<Dashboard />} />
              <Route path="/admin/security" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
