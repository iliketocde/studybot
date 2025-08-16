import { useQuery } from "@tanstack/react-query";
import { Book, Target, Clock, TrendingUp } from "lucide-react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { AIAssistant } from "@/components/ai-assistant";
import { SubjectCard } from "@/components/subject-card";
import { ProgressChart } from "@/components/progress-chart";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { UserProgress, Subject, User } from "@/lib/types";

export default function Subjects() {
  const [, navigate] = useLocation();

  // Fetch user data
  const { data: userData } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch user progress
  const { data: progressData, isLoading } = useQuery<{ progress: UserProgress[] }>({
    queryKey: ["/api/progress"],
  });

  const handleSubjectClick = (subject: Subject) => {
    // Navigate to subject detail page (to be implemented)
    console.log(`Opening ${subject.name} detail page`);
  };

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading your subjects...</p>
          </div>
        </div>
      </div>
    );
  }

  const user = userData?.user;
  const progress = progressData?.progress || [];

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-500 px-6 py-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">My Subjects</h1>
            <p className="text-sm opacity-90">Track your learning progress</p>
          </div>
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <Book className="w-6 h-6" />
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold" data-testid="text-total-subjects">
              {progress.length}
            </div>
            <div className="text-xs opacity-80">Subjects</div>
          </div>
          <div>
            <div className="text-2xl font-bold" data-testid="text-avg-progress">
              {progress.length > 0 ? Math.round(progress.reduce((sum, p) => sum + p.progress, 0) / progress.length) : 0}%
            </div>
            <div className="text-xs opacity-80">Avg Progress</div>
          </div>
          <div>
            <div className="text-2xl font-bold" data-testid="text-total-xp">
              {progress.reduce((sum, p) => sum + p.xp, 0)}
            </div>
            <div className="text-xs opacity-80">Subject XP</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-content">
        <div className="section-spacing content-safe-wide">
        {/* Weekly Progress Chart */}
        <div className="bg-white dark:bg-card rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">This Week's Progress</h2>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <ProgressChart 
            data={progress.length > 0 ? progress.map(p => p.xp || 0) : [0, 0, 0, 0, 0]} 
            labels={progress.length > 0 ? progress.map(p => p.subject?.name?.charAt(0) || "?") : ["M", "T", "W", "T", "F"]}
          />
        </div>

        {/* Subject Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Subjects</h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary"
              onClick={() => navigate('/profile')}
              data-testid="button-manage-subjects"
            >
              Manage
            </Button>
          </div>
          
          {progress.length === 0 ? (
            <div className="text-center py-12">
              <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">
                No subjects found
              </h3>
              <p className="text-gray-500 dark:text-gray-500 mb-4">
                Configure your grade and subjects in settings
              </p>
              <Button 
                onClick={() => navigate('/profile')}
                data-testid="button-setup-subjects"
              >
                Set Up Subjects
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {progress.map((item) => {
                if (!item.subject) return null;
                
                return (
                  <div key={item.id} className="space-y-2">
                    <SubjectCard
                      name={item.subject.name}
                      icon={item.subject.icon}
                      color={item.subject.color}
                      level={item.level}
                      progress={item.progress}
                      onClick={() => handleSubjectClick(item.subject!)}
                    />
                    
                    {/* Subject Details */}
                    <div className="bg-white dark:bg-card rounded-lg p-3 shadow-sm">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 dark:text-gray-400">
                            Last studied: {item.lastStudied ? new Date(item.lastStudied).toLocaleDateString() : 'Never'}
                          </span>
                        </div>
                        <span className="text-primary font-medium">
                          Level {item.level}
                        </span>
                      </div>
                      
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                          <span>Progress</span>
                          <span>{item.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3 text-xs">
                        <span className="text-gray-500 dark:text-gray-400">XP Earned</span>
                        <span className="font-medium text-primary">{item.xp}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </div>
      </div>

      <BottomNavigation />
      <AIAssistant currentPage="subjects" context={`User viewing subjects. Progress: ${progress.length} subjects tracked`} />
    </div>
  );
}