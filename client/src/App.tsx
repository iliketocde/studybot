import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useQuery } from "@tanstack/react-query";

// Pages
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Subjects from "@/pages/subjects";
import Games from "@/pages/games";
import AITutor from "@/pages/ai-tutor";
import Profile from "@/pages/profile";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import TeacherDashboard from "@/pages/teacher-dashboard";
import LiveGames from "@/pages/live-games";
import SubjectLessons from "@/pages/subject-lessons";
import SubjectGames from "@/pages/subject-games";
import PlacementTest from "@/pages/placement-test";
import Books from "@/pages/books";
import BookReader from "@/pages/book-reader";
import StudyMode from "@/pages/study-mode";
import NotFound from "@/pages/not-found";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading StudyQuest...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data || !('user' in data)) {
    return <Login />;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/" component={Home} />
      <Route path="/dashboard">
        <AuthGuard>
          <Dashboard />
        </AuthGuard>
      </Route>
      <Route path="/subjects">
        <AuthGuard>
          <Subjects />
        </AuthGuard>
      </Route>
      <Route path="/games">
        <AuthGuard>
          <Games />
        </AuthGuard>
      </Route>
      <Route path="/ai-tutor">
        <AuthGuard>
          <AITutor />
        </AuthGuard>
      </Route>
      <Route path="/profile">
        <AuthGuard>
          <Profile />
        </AuthGuard>
      </Route>
      <Route path="/teacher">
        <AuthGuard>
          <TeacherDashboard />
        </AuthGuard>
      </Route>
      <Route path="/live-games">
        <AuthGuard>
          <LiveGames />
        </AuthGuard>
      </Route>
      <Route path="/subjects/:subjectName/lessons">
        {(params) => (
          <AuthGuard>
            <SubjectLessons subjectName={decodeURIComponent(params.subjectName)} />
          </AuthGuard>
        )}
      </Route>
      <Route path="/subjects/:subjectName/lessons/:lessonId">
        {(params) => (
          <AuthGuard>
            <SubjectLessons 
              subjectName={decodeURIComponent(params.subjectName)} 
              lessonId={params.lessonId}
            />
          </AuthGuard>
        )}
      </Route>
      <Route path="/subjects/:subjectName/reading">
        {(params) => (
          <AuthGuard>
            <Books />
          </AuthGuard>
        )}
      </Route>
      <Route path="/subjects/:subjectName/games">
        {(params) => (
          <AuthGuard>
            <SubjectGames subjectName={decodeURIComponent(params.subjectName)} />
          </AuthGuard>
        )}
      </Route>
      <Route path="/subjects/:subjectName/placement-test">
        {(params) => (
          <AuthGuard>
            <PlacementTest subjectName={decodeURIComponent(params.subjectName)} />
          </AuthGuard>
        )}
      </Route>
      <Route path="/placement-test/:subjectName">
        {(params) => (
          <AuthGuard>
            <PlacementTest subjectName={decodeURIComponent(params.subjectName)} />
          </AuthGuard>
        )}
      </Route>
      <Route path="/books">
        <AuthGuard>
          <Books />
        </AuthGuard>
      </Route>
      <Route path="/books/:bookId">
        {(params) => (
          <AuthGuard>
            <BookReader bookId={params.bookId} />
          </AuthGuard>
        )}
      </Route>
      <Route path="/study-mode">
        <AuthGuard>
          <StudyMode />
        </AuthGuard>
      </Route>
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
