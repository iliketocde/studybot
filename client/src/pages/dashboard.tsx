import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trophy, Target, Zap, Settings, Coins } from "lucide-react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { AIAssistant } from "@/components/ai-assistant";
import { SubjectCard } from "@/components/subject-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { LunaMascot, LunaWelcome } from "@/components/luna-mascot";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { User, UserProgress, Subject } from "@shared/schema";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch user data
  const { data: userData, isLoading: userLoading } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch user progress
  const { data: progressData, isLoading: progressLoading } = useQuery<{ progress: UserProgress[] }>({
    queryKey: ["/api/progress"],
  });

  // Fetch subjects data
  const { data: subjectsData } = useQuery<{ subjects: Subject[] }>({
    queryKey: ["/api/subjects"],
    retry: false,
  });

  // Start study session mutation
  const startSessionMutation = useMutation({
    mutationFn: async (data: { subjectId?: string; sessionType: string }) => {
      const response = await apiRequest("POST", "/api/study-sessions", {
        ...data,
        duration: 0,
        xpGained: 0,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
  });

  if (userLoading || progressLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  const user = userData?.user;
  const progress = progressData?.progress || [];
  const subjects = subjectsData?.subjects || [];

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleSubjectClick = (subject: Subject) => {
    // Start a study session for this subject
    startSessionMutation.mutate({
      subjectId: subject.id,
      sessionType: 'study'
    });
    // Navigate to subjects page to show available content
    navigate('/subjects');
    toast({
      title: `${subject.name} Selected`,
      description: "Ready to start studying! Check out games and activities.",
    });
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'ai-tutor':
        navigate('/ai-tutor');
        break;
      case 'games':
        navigate('/games');
        break;
      case 'focus':
        // Start a 25-minute focus session
        toast({
          title: "Focus Mode Activated",
          description: "25-minute study session started. Stay focused!",
        });
        // TODO: Implement actual focus timer functionality
        navigate('/subjects');
        break;
      default:
        // Unknown action
    }
  };

  // Calculate daily challenge progress (mock data for now)
  const dailyChallengeProgress = 67; // 2/3 games completed

  return (
    <div className="mobile-container min-h-screen flex flex-col">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header with User Info */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 content-safe-wide text-white page-header">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <i className="fas fa-user text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold" data-testid="text-username">{user.name}</h1>
              <p className="text-sm opacity-90" data-testid="text-grade">Grade {user.grade}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-white bg-opacity-20 rounded-lg px-3 py-2">
              <Coins className="w-4 h-4 mr-1 text-yellow-300" />
              <span className="text-sm font-bold">{user.coins || 0}</span>
            </div>
            
            {/* Luna Mascot in Header */}
            <LunaMascot 
              mood="happy" 
              size="small" 
              position="inline"
              interactive={true}
            />
            
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              className="bg-white bg-opacity-20 hover:bg-white hover:bg-opacity-30 p-3 rounded-lg"
              onClick={() => navigate('/profile')}
              data-testid="button-settings"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>

        </div>
        
        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold" data-testid="text-streak">{user.streak || 0}</div>
            <div className="text-xs opacity-80">Day Streak</div>
          </div>
          <div>
            <div className="text-2xl font-bold" data-testid="text-xp">{(user.xp || 0).toLocaleString()}</div>
            <div className="text-xs opacity-80">Total XP</div>
          </div>
          <div>
            <div className="text-2xl font-bold" data-testid="text-coins">{(user.coins || 0).toLocaleString()}</div>
            <div className="text-xs opacity-80">Coins</div>
          </div>
          <div>
            <div className="text-2xl font-bold" data-testid="text-badges">{Array.isArray(user.badges) ? user.badges.length : 0}</div>
            <div className="text-xs opacity-80">Badges</div>
          </div>
        </div>
      </div>

      {/* Scrollable Content - Full Page Fill */}
      <div className="page-content flex-1 overflow-y-auto">
        <div className="section-spacing content-safe-wide">
          {/* Daily Challenge Banner */}
          <div className="-mt-6">
            <button 
              className="w-full gradient-secondary rounded-xl p-4 text-white shadow-lg text-left hover:scale-105 transition-transform duration-200"
              onClick={() => navigate('/games')}
              data-testid="button-daily-challenge"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold">Daily Challenge</h3>
                  <p className="text-sm opacity-90">Complete 3 Math games</p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Trophy className="w-6 h-6" />
                </div>
              </div>
              <div className="bg-white bg-opacity-20 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-500"
                  style={{ width: `${dailyChallengeProgress}%` }}
                />
              </div>
            </button>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-lg font-bold mb-4 text-primary-contrast">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <Button
                variant="ghost"
                className="mobile-card-interactive flex-col element-spacing h-auto py-4"
                onClick={() => handleQuickAction('ai-tutor')}
                data-testid="button-ai-tutor"
              >
                <i className="fas fa-robot text-2xl text-primary" />
                <div className="text-sm font-medium">AI Tutor</div>
              </Button>
              <Button
                variant="ghost"
                className="mobile-card-interactive flex-col element-spacing h-auto py-4"
                onClick={() => handleQuickAction('games')}
                data-testid="button-games"
              >
                <i className="fas fa-gamepad text-2xl text-green-500" />
                <div className="text-sm font-medium">Games</div>
              </Button>
              <Button
                variant="ghost"
                className="mobile-card-interactive flex-col element-spacing h-auto py-4"
                onClick={() => navigate('/study-mode')}
                data-testid="button-study-mode"
              >
                <i className="fas fa-graduation-cap text-2xl text-blue-500" />
                <div className="text-sm font-medium">Study Mode</div>
              </Button>
              {(user as any)?.userRole === 'teacher' ? (
                <Button
                  variant="ghost"
                  className="mobile-card-interactive flex-col element-spacing h-auto py-4"
                  onClick={() => navigate('/teacher')}
                  data-testid="button-teacher-dashboard"
                >
                  <i className="fas fa-chalkboard-teacher text-2xl text-purple-500" />
                  <div className="text-sm font-medium">My Classes</div>
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  className="mobile-card-interactive flex-col element-spacing h-auto py-4"
                  onClick={() => navigate('/live-games')}
                  data-testid="button-live-games"
                >
                  <i className="fas fa-bolt text-2xl text-yellow-500" />
                  <div className="text-sm font-medium">Live Games</div>
                </Button>
              )}
            </div>
          </div>

          {/* Subjects Section */}
          <div className="bottom-safe-area">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-primary-contrast">Your Subjects</h2>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary"
                onClick={() => navigate('/subjects')}
                data-testid="button-view-all-subjects"
              >
                View All
              </Button>
            </div>
            
            {progress.length === 0 ? (
              <div className="mobile-card text-center py-8">
                <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-secondary-contrast mb-2">
                  No subjects found
                </h3>
                <p className="text-muted-contrast mb-4">
                  Configure your grade and subjects to get started
                </p>
                <Button 
                  onClick={() => navigate('/profile')}
                  data-testid="button-setup-subjects"
                  className="mobile-button"
                >
                  Set Up Subjects
                </Button>
              </div>
            ) : (
              <div className="mobile-grid-2">
                {progress.slice(0, 4).map((prog) => {
                  // Find the corresponding subject
                  const subject = subjects.find(s => s.id === prog.subjectId);
                  if (!subject) return null;
                  
                  return (
                    <SubjectCard
                      key={prog.id}
                      subject={subject}
                      progress={prog.progress}
                      onClick={() => handleSubjectClick(subject)}
                    />
                  );
                }).filter(Boolean)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fixed Footer Components */}
      <BottomNavigation />
      <AIAssistant currentPage="dashboard" context="User dashboard with stats and quick actions" />
    </div>
  );
}
