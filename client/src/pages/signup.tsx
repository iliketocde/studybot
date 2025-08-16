import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { PageTransition, StaggerContainer, StaggerItem, HoverCard } from "@/components/PageTransition";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Users, GraduationCap, User, School, BookOpen, Sparkles } from "lucide-react";

type AccountType = "personal" | "family" | "school";
type UserRole = "student" | "teacher" | "parent";

interface SignupFormData {
  username: string;
  password: string;
  confirmPassword: string;
  name: string;
  grade: string;
  accountType: AccountType;
  userRole: UserRole;
  // Family account fields
  familyName: string;
  // School account fields
  schoolName: string;
  schoolCode: string;
  className: string;
  classCode: string; // For students joining existing class
}

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState<"account-type" | "details">("account-type");
  const [selectedAccountType, setSelectedAccountType] = useState<AccountType | null>(null);
  const [formData, setFormData] = useState<SignupFormData>({
    username: "",
    password: "",
    confirmPassword: "",
    name: "",
    grade: "",
    accountType: "personal",
    userRole: "student",
    familyName: "",
    schoolName: "",
    schoolCode: "",
    className: "",
    classCode: "",
  });

  const signupMutation = useMutation({
    mutationFn: async (data: Partial<SignupFormData>) => {
      const response = await apiRequest("POST", "/api/auth/signup", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account Created! 🎉",
        description: "Welcome to StudyQuest! You can now start your learning journey.",
      });
      setLocation("/login");
    },
    onError: (error: any) => {
      toast({
        title: "Signup Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAccountTypeSelect = (type: AccountType) => {
    setSelectedAccountType(type);
    setFormData(prev => ({ 
      ...prev, 
      accountType: type,
      userRole: type === "school" ? "student" : type === "family" ? "parent" : "student"
    }));
    setStep("details");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Please make sure your passwords match.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    signupMutation.mutate(formData);
  };

  const accountTypes = [
    {
      type: "personal" as AccountType,
      title: "Personal Account",
      description: "Perfect for individual learners who want to explore subjects at their own pace",
      icon: <User className="w-8 h-8" />,
      features: [
        "Personal progress tracking",
        "AI tutor Luna",
        "All educational games",
        "Custom study goals",
        "Achievement badges"
      ],
      color: "from-blue-500 to-cyan-500",
    },
    {
      type: "family" as AccountType,
      title: "Family Account",
      description: "Connect multiple children under one parent account for easy monitoring",
      icon: <Users className="w-8 h-8" />,
      features: [
        "Multiple child accounts",
        "Parent progress monitoring",
        "Family learning goals",
        "Shared achievements",
        "Parental controls"
      ],
      color: "from-green-500 to-emerald-500",
    },
    {
      type: "school" as AccountType,
      title: "School Account",
      description: "For teachers and students to connect in classroom environments",
      icon: <GraduationCap className="w-8 h-8" />,
      features: [
        "Classroom management",
        "Live multiplayer games",
        "Student progress tracking",
        "Assignment creation",
        "Real-time collaboration"
      ],
      color: "from-purple-500 to-pink-500",
    },
  ];

  if (step === "account-type") {
    return (
      <div className="mobile-container">
        <div className="status-bar">
          <span>9:41</span>
          <span>StudyQuest Signup</span>
          <span>🔋 📶</span>
        </div>

        <PageTransition>
          <div className="p-6 space-y-6">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Welcome to StudyQuest!
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Choose your account type to get started on your learning adventure
              </p>
            </div>

            <StaggerContainer className="space-y-4" delay={0.2}>
              {accountTypes.map((account, index) => (
                <StaggerItem key={account.type} index={index}>
                  <HoverCard scale={1.02}>
                    <Card 
                      className="cursor-pointer border-2 hover:border-purple-300 transition-colors"
                      onClick={() => handleAccountTypeSelect(account.type)}
                      data-testid={`account-type-${account.type}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          <div className={`p-3 rounded-lg bg-gradient-to-r ${account.color} text-white`}>
                            {account.icon}
                          </div>
                          <div className="flex-1 space-y-2">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                              {account.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {account.description}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {account.features.slice(0, 3).map((feature, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {feature}
                                </Badge>
                              ))}
                              {account.features.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{account.features.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerContainer>

            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Already have an account?{" "}
                <button
                  onClick={() => setLocation("/login")}
                  className="text-purple-600 hover:underline font-medium"
                  data-testid="link-login"
                >
                  Sign in here
                </button>
              </p>
            </div>
          </div>
        </PageTransition>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest Signup</span>
        <span>🔋 📶</span>
      </div>

      <PageTransition>
        <div className="p-6">
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={() => setStep("account-type")}
              className="mb-4"
              data-testid="button-back"
            >
              ← Back
            </Button>
            
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Create Your {selectedAccountType} Account
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Fill in your details to get started
              </p>
            </div>
          </div>

          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleFormSubmit} className="space-y-4">
                {/* Basic Information */}
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter your full name"
                      required
                      data-testid="input-name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                      placeholder="Choose a unique username"
                      required
                      data-testid="input-username"
                    />
                  </div>

                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Create a secure password"
                      required
                      data-testid="input-password"
                    />
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Confirm your password"
                      required
                      data-testid="input-confirm-password"
                    />
                  </div>

                  <div>
                    <Label htmlFor="grade">Grade Level</Label>
                    <Select value={formData.grade} onValueChange={(value) => setFormData(prev => ({ ...prev, grade: value }))}>
                      <SelectTrigger data-testid="select-grade">
                        <SelectValue placeholder="Select your grade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="K">Kindergarten</SelectItem>
                        <SelectItem value="1">1st Grade</SelectItem>
                        <SelectItem value="2">2nd Grade</SelectItem>
                        <SelectItem value="3">3rd Grade</SelectItem>
                        <SelectItem value="4">4th Grade</SelectItem>
                        <SelectItem value="5">5th Grade</SelectItem>
                        <SelectItem value="6">6th Grade</SelectItem>
                        <SelectItem value="7">7th Grade</SelectItem>
                        <SelectItem value="8">8th Grade</SelectItem>
                        <SelectItem value="9">9th Grade</SelectItem>
                        <SelectItem value="10">10th Grade</SelectItem>
                        <SelectItem value="11">11th Grade</SelectItem>
                        <SelectItem value="12">12th Grade</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* School Account Fields */}
                {selectedAccountType === "school" && (
                  <div className="space-y-4 border-t pt-4">
                    <h3 className="font-semibold text-gray-800 dark:text-white flex items-center">
                      <School className="w-5 h-5 mr-2" />
                      School Information
                    </h3>

                    <div>
                      <Label htmlFor="userRole">I am a...</Label>
                      <Select 
                        value={formData.userRole} 
                        onValueChange={(value: UserRole) => setFormData(prev => ({ ...prev, userRole: value }))}
                      >
                        <SelectTrigger data-testid="select-user-role">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="student">Student</SelectItem>
                          <SelectItem value="teacher">Teacher</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {formData.userRole === "teacher" && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="schoolName">School Name</Label>
                          <Input
                            id="schoolName"
                            value={formData.schoolName}
                            onChange={(e) => setFormData(prev => ({ ...prev, schoolName: e.target.value }))}
                            placeholder="Enter your school name"
                            data-testid="input-school-name"
                          />
                        </div>

                        <div>
                          <Label htmlFor="className">Class Name</Label>
                          <Input
                            id="className"
                            value={formData.className}
                            onChange={(e) => setFormData(prev => ({ ...prev, className: e.target.value }))}
                            placeholder="e.g., 5th Grade Math"
                            data-testid="input-class-name"
                          />
                        </div>
                      </div>
                    )}

                    {formData.userRole === "student" && (
                      <div>
                        <Label htmlFor="classCode">Class Code</Label>
                        <Input
                          id="classCode"
                          value={formData.classCode}
                          onChange={(e) => setFormData(prev => ({ ...prev, classCode: e.target.value }))}
                          placeholder="Enter your teacher's class code"
                          data-testid="input-class-code"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Ask your teacher for the class code to join
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Family Account Fields */}
                {selectedAccountType === "family" && (
                  <div className="space-y-4 border-t pt-4">
                    <h3 className="font-semibold text-gray-800 dark:text-white flex items-center">
                      <Users className="w-5 h-5 mr-2" />
                      Family Information
                    </h3>

                    <div>
                      <Label htmlFor="familyName">Family Name</Label>
                      <Input
                        id="familyName"
                        value={formData.familyName}
                        onChange={(e) => setFormData(prev => ({ ...prev, familyName: e.target.value }))}
                        placeholder="e.g., The Smith Family"
                        data-testid="input-family-name"
                      />
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  disabled={signupMutation.isPending}
                  data-testid="button-create-account"
                >
                  {signupMutation.isPending ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    </div>
  );
}