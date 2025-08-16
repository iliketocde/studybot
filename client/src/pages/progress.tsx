import { useQuery } from "@tanstack/react-query";
import { Calendar, TrendingUp, Award, Clock } from "lucide-react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { ProgressChart } from "@/components/progress-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, UserProgress, StudySession } from "@/lib/types";

export default function Progress() {
  // Fetch user data
  const { data: userData } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch user progress
  const { data: progressData } = useQuery<{ progress: UserProgress[] }>({
    queryKey: ["/api/progress"],
  });

  // Fetch study sessions for weekly chart
  const { data: sessionsData } = useQuery<{ sessions: StudySession[] }>({
    queryKey: ["/api/study-sessions"],
    select: (data) => ({
      sessions: data.sessions.slice(0, 7) // Last 7 sessions
    }),
  });

  const user = userData?.user;
  const progress = progressData?.progress || [];
  const sessions = sessionsData?.sessions || [];

  // Calculate weekly stats
  const weeklyStats = {
    studyTime: sessions.reduce((total, session) => total + session.duration, 0),
    gamesCompleted: sessions.filter(s => s.sessionType === 'game').length,
    xpGained: sessions.reduce((total, session) => total + session.xpGained, 0),
    topicsCompleted: 0, // Placeholder
  };

  // Generate mock daily study data for chart
  const dailyStudyData = [45, 60, 30, 80, 20, 55, 70]; // Minutes per day
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Mock recent badges data
  const recentBadges = [
    { name: "10 Day Streak", icon: "fa-fire", color: "from-yellow-400 to-orange-500" },
    { name: "Math Master", icon: "fa-crown", color: "from-purple-400 to-pink-500" },
    { name: "Quick Thinker", icon: "fa-brain", color: "from-blue-400 to-cyan-500" },
  ];

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-6 text-white">
        <h1 className="text-2xl font-bold">Study Progress</h1>
        <p className="text-sm opacity-90">Track your learning journey</p>
      </div>

      <div className="px-6 py-4 bottom-safe-area space-y-6">
        {/* Weekly Overview */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-green-500" />
              <span>This Week</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary" data-testid="text-weekly-study-time">
                  {formatTime(weeklyStats.studyTime)}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Study Time</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500" data-testid="text-weekly-games">
                  {weeklyStats.gamesCompleted}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Games Completed</div>
              </div>
            </div>
            
            {/* Weekly Chart */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Daily Study Time
              </h4>
              <ProgressChart 
                data={dailyStudyData} 
                labels={dayLabels} 
                height={80}
              />
            </div>
          </CardContent>
        </Card>

        {/* Subject Progress */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <span>Subject Mastery</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {progress.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-600 dark:text-gray-400">No progress data available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {progress.map((item) => {
                  if (!item.subject) return null;
                  
                  const colorMap = {
                    blue: { bg: "bg-blue-100 dark:bg-blue-900", icon: "text-blue-500", level: "text-blue-500" },
                    green: { bg: "bg-green-100 dark:bg-green-900", icon: "text-green-500", level: "text-green-500" },
                    purple: { bg: "bg-purple-100 dark:bg-purple-900", icon: "text-purple-500", level: "text-purple-500" },
                    orange: { bg: "bg-orange-100 dark:bg-orange-900", icon: "text-orange-500", level: "text-orange-500" },
                  };
                  
                  const colors = colorMap[item.subject.color] || colorMap.blue;
                  
                  return (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 ${colors.bg} rounded-full flex items-center justify-center`}>
                          <i className={`fas ${item.subject.icon} ${colors.icon}`} />
                        </div>
                        <div>
                          <div className="font-semibold" data-testid={`subject-name-${item.subject.name.toLowerCase()}`}>
                            {item.subject.name}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {item.progress}% complete
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-semibold ${colors.level}`}>
                          Level {item.level}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          {(item.xp || 0).toLocaleString()} XP
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Achievement Badges */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-yellow-500" />
              <span>Recent Achievements</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {recentBadges.map((badge, index) => (
                <div key={index} className="text-center">
                  <div className={`w-16 h-16 bg-gradient-to-br ${badge.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                    <i className={`fas ${badge.icon} text-white text-xl`} />
                  </div>
                  <div className="text-xs font-medium" data-testid={`badge-${index}`}>
                    {badge.name}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Overall Stats */}
        {user && (
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-purple-500" />
                <span>Overall Performance</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-purple-500">
                    {user.streak}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Current Streak</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-indigo-500">
                    {user.xp.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">Total XP</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
