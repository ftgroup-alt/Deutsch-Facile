import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Layout from "./components/Layout";
import { ThemeProvider } from "./components/theme-provider";
import Courses from "./pages/Courses";
import Tests from "./pages/Tests";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Legal from "./pages/Legal";
import CourseDetail from "./pages/CourseDetail";
import LessonPage from "./pages/LessonPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResendConfirmation from "./pages/ResendConfirmation";
import UserAccount from "./pages/UserAccount";
import TestPage from "./pages/TestPage"; // Import new test page
import TestResultPage from "./pages/TestResultPage"; // Import new test result page
import DownloadApp from "./pages/DownloadApp"; // Updated import for DownloadApp page
import { useAuth } from "./hooks/useAuth";
import { useTranslation } from "react-i18next"; // Import useTranslation

const queryClient = new QueryClient();

// A simple ProtectedRoute component
const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { isLoggedIn, loading } = useAuth();
  const { t } = useTranslation(); // Use translation hook

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Navigate to="/connexion" replace />;
  }

  return children;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Index />} />
              <Route path="/cours" element={<Courses />} />
              <Route path="/cours/:courseId" element={<CourseDetail />} />
              <Route path="/cours/:courseId/lesson" element={<LessonPage />} />
              <Route path="/tests" element={<Tests />} />
              <Route
                path="/tests/:testId"
                element={
                  <ProtectedRoute>
                    <TestPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/tests/results/:testId"
                element={
                  <ProtectedRoute>
                    <TestResultPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/contact" element={<Contact />} />
              <Route path="/connexion" element={<Login />} />
              <Route path="/inscription" element={<SignUp />} />
              <Route path="/mentions-legales" element={<Legal />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/resend-confirmation" element={<ResendConfirmation />} />
              <Route path="/telecharger-app" element={<DownloadApp />} /> {/* Updated route path and component */}
              <Route
                path="/espace-utilisateur"
                element={
                  <ProtectedRoute>
                    <UserAccount />
                  </ProtectedRoute>
                }
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;