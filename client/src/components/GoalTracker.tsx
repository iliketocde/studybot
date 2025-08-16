import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Target, Clock, Plus, Check, Edit3, Trash2, Calendar, Zap } from "lucide-react";

interface Goal {
  id: string;
  title: string;
  subject: string;
  type: 'daily' | 'weekly' | 'monthly';
  target: number;
  current: number;
  unit: 'minutes' | 'questions' | 'lessons' | 'games';
  deadline: Date;
  completed: boolean;
  streak: number;
}

interface GoalTrackerProps {
  goals?: Goal[];
  onGoalAdd?: (goal: Omit<Goal, 'id' | 'current' | 'completed' | 'streak'>) => void;
  onGoalUpdate?: (goalId: string, progress: number) => void;
  onGoalComplete?: (goalId: string) => void;
}

const PRESET_GOALS = [
  { title: "Daily Math Practice", subject: "Math", type: "daily" as const, target: 15, unit: "minutes" as const },
  { title: "Weekly Reading", subject: "Reading", type: "weekly" as const, target: 5, unit: "lessons" as const },
  { title: "Science Questions", subject: "Science", type: "daily" as const, target: 10, unit: "questions" as const },
  { title: "Weekly Gaming", subject: "All", type: "weekly" as const, target: 3, unit: "games" as const },
];

export function GoalTracker({ goals = [], onGoalAdd, onGoalUpdate, onGoalComplete }: GoalTrackerProps) {
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: "",
    subject: "Math",
    type: "daily" as const,
    target: 15,
    unit: "minutes" as const,
  });

  // Sample goals for demo
  const demoGoals: Goal[] = [
    {
      id: "1",
      title: "Daily Math Practice",
      subject: "Math",
      type: "daily",
      target: 15,
      current: 8,
      unit: "minutes",
      deadline: new Date(Date.now() + 16 * 60 * 60 * 1000), // 16 hours from now
      completed: false,
      streak: 3,
    },
    {
      id: "2", 
      title: "Weekly Reading Challenge",
      subject: "Reading",
      type: "weekly",
      target: 5,
      current: 3,
      unit: "lessons",
      deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
      completed: false,
      streak: 1,
    },
    {
      id: "3",
      title: "Science Quiz Master",
      subject: "Science", 
      type: "daily",
      target: 10,
      current: 10,
      unit: "questions",
      deadline: new Date(Date.now() + 8 * 60 * 60 * 1000), // 8 hours from now
      completed: true,
      streak: 7,
    },
  ];

  const activeGoals = goals.length > 0 ? goals : demoGoals;

  const handleAddGoal = () => {
    if (!newGoal.title.trim()) return;

    const goal = {
      ...newGoal,
      deadline: new Date(Date.now() + (newGoal.type === 'daily' ? 24 : newGoal.type === 'weekly' ? 7 * 24 : 30 * 24) * 60 * 60 * 1000),
    };

    onGoalAdd?.(goal);
    setNewGoal({
      title: "",
      subject: "Math",
      type: "daily",
      target: 15,
      unit: "minutes",
    });
    setIsAddingGoal(false);
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return "from-green-500 to-emerald-500";
    if (progress >= 75) return "from-blue-500 to-cyan-500";
    if (progress >= 50) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  const getTimeLeft = (deadline: Date) => {
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    
    if (diff <= 0) return "Overdue";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h left`;
    }
    if (hours > 0) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  const getGoalTypeIcon = (type: string) => {
    switch (type) {
      case 'daily': return "🌅";
      case 'weekly': return "📅";
      case 'monthly': return "🗓️";
      default: return "🎯";
    }
  };

  const getUnitEmoji = (unit: string) => {
    switch (unit) {
      case 'minutes': return "⏰";
      case 'questions': return "❓";
      case 'lessons': return "📚";
      case 'games': return "🎮";
      default: return "📊";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Target className="w-5 h-5 text-purple-600" />
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Learning Goals</h2>
        </div>
        <Button
          onClick={() => setIsAddingGoal(true)}
          size="sm"
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          data-testid="button-add-goal"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Goal
        </Button>
      </div>

      {/* Add Goal Form */}
      {isAddingGoal && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200">
            <CardHeader>
              <CardTitle className="text-lg">Create New Goal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Goal Title</label>
                <Input
                  value={newGoal.title}
                  onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Daily Math Practice"
                  data-testid="input-goal-title"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Subject</label>
                  <Select value={newGoal.subject} onValueChange={(value) => setNewGoal(prev => ({ ...prev, subject: value }))}>
                    <SelectTrigger data-testid="select-goal-subject">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Math">Math</SelectItem>
                      <SelectItem value="Reading">Reading</SelectItem>
                      <SelectItem value="Science">Science</SelectItem>
                      <SelectItem value="History">History</SelectItem>
                      <SelectItem value="All">All Subjects</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Type</label>
                  <Select value={newGoal.type} onValueChange={(value: any) => setNewGoal(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger data-testid="select-goal-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Target</label>
                  <Input
                    type="number"
                    value={newGoal.target}
                    onChange={(e) => setNewGoal(prev => ({ ...prev, target: parseInt(e.target.value) || 0 }))}
                    placeholder="15"
                    data-testid="input-goal-target"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Unit</label>
                  <Select value={newGoal.unit} onValueChange={(value: any) => setNewGoal(prev => ({ ...prev, unit: value }))}>
                    <SelectTrigger data-testid="select-goal-unit">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minutes">Minutes</SelectItem>
                      <SelectItem value="questions">Questions</SelectItem>
                      <SelectItem value="lessons">Lessons</SelectItem>
                      <SelectItem value="games">Games</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button onClick={handleAddGoal} data-testid="button-save-goal">
                  <Check className="w-4 h-4 mr-1" />
                  Save Goal
                </Button>
                <Button variant="outline" onClick={() => setIsAddingGoal(false)} data-testid="button-cancel-goal">
                  Cancel
                </Button>
              </div>

              {/* Preset Goals */}
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Quick presets:</p>
                <div className="flex flex-wrap gap-2">
                  {PRESET_GOALS.map((preset, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => setNewGoal(preset)}
                      className="text-xs"
                      data-testid={`preset-goal-${index}`}
                    >
                      {preset.title}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Goals List */}
      <div className="space-y-3">
        {activeGoals.map((goal, index) => {
          const progress = Math.min((goal.current / goal.target) * 100, 100);
          
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`${goal.completed ? 'bg-green-50 dark:bg-green-900/20 border-green-200' : 'hover:shadow-md transition-shadow'}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className={`font-semibold ${goal.completed ? 'text-green-800 dark:text-green-200' : 'text-gray-800 dark:text-white'}`}>
                          {goal.title}
                        </h3>
                        {goal.completed && <Check className="w-4 h-4 text-green-600" />}
                      </div>
                      
                      <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                        <Badge variant="secondary" className="text-xs">
                          {getGoalTypeIcon(goal.type)} {goal.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {goal.subject}
                        </Badge>
                        {goal.streak > 0 && (
                          <Badge className="bg-orange-100 text-orange-800 text-xs">
                            🔥 {goal.streak} day streak
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-800 dark:text-white">
                        {goal.current} / {goal.target}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center">
                        {getUnitEmoji(goal.unit)} {goal.unit}
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Progress
                      </span>
                      <span className="text-sm font-bold text-gray-800 dark:text-white">
                        {Math.round(progress)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <motion.div
                        className={`h-3 rounded-full bg-gradient-to-r ${getProgressColor(progress)} relative overflow-hidden`}
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      >
                        {progress > 0 && (
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
                        )}
                      </motion.div>
                    </div>
                  </div>

                  {/* Time Left */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>{getTimeLeft(goal.deadline)}</span>
                    </div>
                    
                    <div className="flex space-x-1">
                      {!goal.completed && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onGoalUpdate?.(goal.id, goal.current + 1)}
                          className="h-7 px-2"
                          data-testid={`button-progress-${goal.id}`}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      )}
                      {goal.completed && (
                        <Badge className="bg-green-100 text-green-800">
                          <Zap className="w-3 h-3 mr-1" />
                          Completed!
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {activeGoals.length === 0 && (
        <Card className="border-dashed border-2">
          <CardContent className="text-center p-8">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">No Goals Yet</h3>
            <p className="text-gray-500 dark:text-gray-500 mb-4">
              Set your first learning goal and start your journey!
            </p>
            <Button onClick={() => setIsAddingGoal(true)} data-testid="button-first-goal">
              <Plus className="w-4 h-4 mr-1" />
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}