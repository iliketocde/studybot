import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trophy, Target, Zap, Settings } from "lucide-react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { SubjectCard } from "@/components/subject-card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { User, UserProgress, Subject } from "@/lib/types";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  // Fetch user data
  const { data: userData, isLoading: userLoading } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch user progress
  const { data: progressData, isLoading: progressLoading } = useQuery<{ progress: UserProgress[] }>({
    queryKey: ["/api/progress"],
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
        <div className="flex items-center justify-center min-h-screen">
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
    // Navigate to subject detail (placeholder for now)
    console.log(`Opening ${subject.name} study session`);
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
        // Start focus timer (placeholder)
        console.log('Starting focus timer');
        break;
    }
  };

  // Calculate daily challenge progress (mock data for now)
  const dailyChallengeProgress = 67; // 2/3 games completed

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header with User Info */}
      <div className="gradient-primary px-6 py-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <i className="fas fa-user text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold" data-testid="text-username">{user.name}</h1>
              <p className="text-sm opacity-90" data-testid="text-grade">Grade {user.grade}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="bg-white bg-opacity-20 hover:bg-white hover:bg-opacity-30 p-2 rounded-lg"
            onClick={() => navigate('/profile')}
            data-testid="button-settings"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
        
        {/* Stats Row */}
        <div className="flex justify-between text-center">
          <div>
            <div className="text-2xl font-bold" data-testid="text-streak">{user.streak || 0}</div>
            <div className="text-xs opacity-80">Day Streak</div>
          </div>
          <div>
            <div className="text-2xl font-bold" data-testid="text-xp">{(user.xp || 0).toLocaleString()}</div>
            <div className="text-xs opacity-80">Total XP</div>
          </div>
          <div>
            <div className="text-2xl font-bold" data-testid="text-badges">{(user.badges || []).length}</div>
            <div className="text-xs opacity-80">Badges</div>
          </div>
        </div>
      </div>

      {/* Daily Challenge Banner */}
      <div className="mx-6 -mt-6 mb-6">
        <div className="gradient-secondary rounded-xl p-4 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Daily Challenge</h3>
              <p className="text-sm opacity-90">Complete 3 Math games</p>
            </div>
            <div className="text-right">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6" />
              </div>
            </div>
          </div>
          <div className="mt-3 bg-white bg-opacity-20 rounded-full h-2">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-500"
              style={{ width: `${dailyChallengeProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-6 mb-6">
        <div className="flex space-x-4">
          <Button
            variant="ghost"
            className="flex-1 bg-primary-50 dark:bg-primary/20 p-4 rounded-xl h-auto flex-col space-y-2 hover:bg-primary-100 dark:hover:bg-primary/30"
            onClick={() => handleQuickAction('ai-tutor')}
            data-testid="button-ai-tutor"
          >
            <i className="fas fa-robot text-2xl text-primary mb-2" />
            <div className="text-sm font-medium">AI Tutor</div>
          </Button>
          <Button
            variant="ghost"
            className="flex-1 bg-green-50 dark:bg-green-900 dark:bg-opacity-20 p-4 rounded-xl h-auto flex-col space-y-2 hover:bg-green-100 dark:hover:bg-green-800 dark:hover:bg-opacity-30"
            onClick={() => handleQuickAction('games')}
            data-testid="button-games"
          >
            <i className="fas fa-gamepad text-2xl text-green-500 mb-2" />
            <div className="text-sm font-medium">Games</div>
          </Button>
          <Button
            variant="ghost"
            className="flex-1 bg-pink-50 dark:bg-pink-900 dark:bg-opacity-20 p-4 rounded-xl h-auto flex-col space-y-2 hover:bg-pink-100 dark:hover:bg-pink-800 dark:hover:bg-opacity-30"
            onClick={() => handleQuickAction('focus')}
            data-testid="button-focus"
          >
            <i className="fas fa-clock text-2xl text-pink-500 mb-2" />
            <div className="text-sm font-medium">Focus</div>
          </Button>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="px-6 bottom-safe-area">
        <h2 className="text-lg font-bold mb-4">Your Subjects</h2>
        
        {progress.length === 0 ? (
          <div className="text-center py-8">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No subjects found. Please check your grade settings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {progress.map((item) => {
              if (!item.subject) return null;
              
              return (
                <SubjectCard
                  key={item.id}
                  name={item.subject.name}
                  icon={item.subject.icon}
                  color={item.subject.color}
                  level={item.level}
                  progress={item.progress}
                  onClick={() => handleSubjectClick(item.subject!)}
                />
              );
            })}
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
