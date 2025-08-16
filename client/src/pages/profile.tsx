import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { BottomNavigation } from "@/components/bottom-navigation";
import { ObjectUploader } from "@/components/ObjectUploader";
import { ThemeCustomizer } from "@/components/theme-customizer";
import { AvatarSelector, getAvatarEmoji } from "@/components/AvatarSelector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { getThemeForGrade, getEncouragementMessage } from "@/utils/gradeThemes";
import { User, Subject } from "@shared/schema";
import { Camera, User as UserIcon, Settings, Trophy, Star, BookOpen, LogOut, Sparkles } from "lucide-react";

export default function Profile() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    grade: "",
    subjects: [] as string[],
    darkMode: false,
    avatarCharacter: "default",
  });

  // Get user data
  const { data: userData, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  // Get available subjects
  const { data: subjectsData } = useQuery({
    queryKey: ["/api/subjects"],
    retry: false,
  });

  const user = userData?.user as User;
  const subjects = (subjectsData?.subjects as Subject[]) || [];
  
  if (!user || isLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        grade: user.grade,
        subjects: Array.isArray(user.subjects) ? user.subjects : [],
        darkMode: user.darkMode,
        avatarCharacter: user.avatarCharacter || "default",
      });
    }
  }, [user]);

  // Update user profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", "/api/auth/profile", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setIsEditing(false);
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Avatar upload mutations
  const getUploadUrlMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/avatars/upload", {});
      return response.json();
    }
  });

  const updateAvatarMutation = useMutation({
    mutationFn: async (avatarUrl: string) => {
      const response = await apiRequest("PUT", "/api/auth/avatar", { avatarUrl });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Avatar Updated",
        description: "Your profile picture has been updated successfully.",
      });
    }
  });

  const handleGetUploadParameters = async () => {
    const data = await getUploadUrlMutation.mutateAsync();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleAvatarUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadUrl = result.successful[0].uploadURL;
      updateAvatarMutation.mutate(uploadUrl);
    }
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleSubjectToggle = (subjectId: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subjectId)
        ? prev.subjects.filter(id => id !== subjectId)
        : [...prev.subjects, subjectId]
    }));
  };

  const handleAvatarCharacterSelect = (avatarId: string) => {
    setFormData(prev => ({ ...prev, avatarCharacter: avatarId }));
    updateProfileMutation.mutate({ ...formData, avatarCharacter: avatarId });
  };

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      queryClient.clear();
      toast({
        title: "Goodbye!",
        description: "You have been successfully logged out. See you next time!",
      });
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: "Error",
        description: "There was an issue logging out. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  const grades = ["K", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 content-safe-wide text-white page-header">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Profile</h1>
          <p className="text-purple-100 text-sm">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile Content */}
      <div className="page-content space-y-6">
        {/* Profile Picture & Basic Info */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center overflow-hidden">
                  {user.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-4xl">
                      {getAvatarEmoji(user.avatarCharacter || "default")}
                    </div>
                  )}
                </div>
                <ObjectUploader
                  maxNumberOfFiles={1}
                  maxFileSize={5242880} // 5MB
                  onGetUploadParameters={handleGetUploadParameters}
                  onComplete={handleAvatarUploadComplete}
                  buttonClassName="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-purple-600 hover:bg-purple-700 p-0"
                >
                  <Camera className="w-4 h-4" />
                </ObjectUploader>
              </div>
              
              {/* Avatar Character Selector */}
              <div className="w-full">
                <AvatarSelector
                  currentAvatar={user.avatarCharacter || "default"}
                  userGrade={parseInt(user.grade) || 3}
                  onAvatarSelect={handleAvatarCharacterSelect}
                  trigger={
                    <Button variant="outline" size="sm" className="w-full">
                      <Sparkles className="w-4 h-4 mr-2" />
                      Choose Learning Buddy
                    </Button>
                  }
                />
              </div>
              
              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">{user.name}</h2>
                <p className="text-gray-600 dark:text-gray-400">Grade {user.grade}</p>
              </div>

              {/* Stats */}
              <div className="flex space-x-6 text-center">
                <div>
                  <p className="text-lg font-bold text-purple-600">{user.xp}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">XP</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-orange-500">{user.streak}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Streak</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-yellow-500">{user.coins}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Coins</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>Personal Information</span>
              </CardTitle>
              <Button
                size="sm"
                variant={isEditing ? "default" : "outline"}
                onClick={() => setIsEditing(!isEditing)}
                data-testid="button-edit-profile"
              >
                {isEditing ? "Cancel" : "Edit"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                disabled={!isEditing}
                data-testid="input-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="grade">Grade Level</Label>
              <Select
                value={formData.grade}
                onValueChange={(value) => setFormData(prev => ({ ...prev, grade: value }))}
                disabled={!isEditing}
              >
                <SelectTrigger data-testid="select-grade">
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((grade) => (
                    <SelectItem key={grade} value={grade}>{grade} Grade</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="darkMode">Dark Mode</Label>
              <Switch
                id="darkMode"
                checked={formData.darkMode}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, darkMode: checked }))}
                disabled={!isEditing}
                data-testid="switch-dark-mode"
              />
            </div>

            {isEditing && (
              <Button
                onClick={handleSaveProfile}
                disabled={updateProfileMutation.isPending}
                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                data-testid="button-save-profile"
              >
                {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Theme Customization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5" />
                <span>Theme Customization</span>
              </div>
              <ThemeCustomizer user={user} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Personalize your StudyQuest experience with themes that unlock as you progress!
              Complete lessons, earn badges, and gain XP to unlock new colors and backgrounds.
            </p>
          </CardContent>
        </Card>

        {/* Subject Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5" />
              <span>Subject Preferences</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {subjects.map((subject) => (
                <Button
                  key={subject.id}
                  variant={formData.subjects.includes(subject.id) ? "default" : "outline"}
                  size="sm"
                  className={`justify-start text-left ${
                    formData.subjects.includes(subject.id)
                      ? "bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                      : ""
                  }`}
                  onClick={() => handleSubjectToggle(subject.id)}
                  disabled={!isEditing}
                  data-testid={`subject-${subject.id}`}
                >
                  <span className="mr-2">{subject.icon}</span>
                  <span className="text-xs">{subject.name}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="w-5 h-5" />
              <span>Achievements</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {user.badges && Array.isArray(user.badges) && user.badges.length > 0 ? (
                user.badges.map((badge: any, index: number) => (
                  <Badge key={index} variant="secondary" className="justify-center p-2">
                    <Star className="w-4 h-4 mr-1" />
                    {badge.name || "Achievement"}
                  </Badge>
                ))
              ) : (
                <p className="text-gray-500 col-span-2 text-center py-4">
                  No achievements yet. Keep studying to earn badges!
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Logout Section */}
        <Card className="border-red-200">
          <CardContent className="p-6">
            <Button
              onClick={handleLogout}
              variant="destructive"
              className="w-full"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}