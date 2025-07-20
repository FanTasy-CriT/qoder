import { useEffect, useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AuthResponse, AuthTokens } from "@/types/api";
import { useAuth } from "@/hooks/use-auth";
import {
  Sparkles,
  MessageSquare,
  Brain,
  ArrowRight,
  CheckCircle,
  Zap,
  Users,
} from "lucide-react";

import journeyAILogoFull from "@/assets/logo/JourneyAI-Logo-Full.svg";

import { LoginForm } from "./login-form";
import { RegistrationForm } from "./registration-form";
import { ProfileSetupForm } from "./profile-setup-form";
import { useUser } from "@/libs/auth";

type AuthSteps = "login" | "registration" | "profile-setup";

const FeatureCard = ({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description: string;
}) => (
  <div className="flex items-start space-x-3 p-4 rounded-lg bg-gray-50 border border-gray-200">
    <div className="flex-shrink-0">
      <Icon className="h-5 w-5 text-gray-600" />
    </div>
    <div>
      <h4 className="font-semibold text-gray-900 text-sm">{title}</h4>
      <p className="text-gray-600 text-xs mt-1 leading-relaxed">
        {description}
      </p>
    </div>
  </div>
);

const AuthLeftPanel = ({ step }: { step: AuthSteps }) => {
  const isProfileSetup = step === "profile-setup";

  if (isProfileSetup) {
    return (
      <div className="flex-1 bg-gray-50 p-12 flex flex-col justify-center border-r border-gray-200">
        <div className="max-w-lg">
          <div className="flex items-center space-x-3 mb-8">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <h2 className="text-3xl font-bold text-gray-900">Almost There!</h2>
          </div>
          <p className="text-gray-600 text-lg mb-10 leading-relaxed">
            Just one more step to personalize your Journey AI experience. Tell
            us how you'd like to be addressed.
          </p>
          <div className="space-y-5">
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-700 font-medium">
                Account created successfully
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-gray-700 font-medium">
                Setting up your profile...
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
              <span className="text-gray-500">Ready to explore Journey AI</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 p-12 flex flex-col justify-center border-r border-gray-200">
      <div className="max-w-lg">
        <Badge className="bg-gray-100 text-gray-700 border-gray-200 mb-8 w-fit">
          <Sparkles className="h-3 w-3 mr-2" />
          AI-Powered Assistant
        </Badge>

        <h1 className="text-4xl font-bold mb-6 leading-tight text-gray-900">
          Your Personal AI Assistant for Everything
        </h1>

        <p className="text-gray-600 text-lg mb-10 leading-relaxed">
          Journey AI helps you accomplish tasks, get answers, and boost
          productivity with powerful AI that understands your context and
          preferences.
        </p>

        <div className="space-y-4 mb-10">
          <FeatureCard
            icon={Brain}
            title="Intelligent Conversations"
            description="Have natural conversations with AI that remembers your context and preferences"
          />
          <FeatureCard
            icon={Zap}
            title="Boost Productivity"
            description="Automate tasks, generate content, and get instant answers to complex questions"
          />
          <FeatureCard
            icon={Users}
            title="Team Collaboration"
            description="Share workspaces and collaborate with team members on AI-assisted projects"
          />
        </div>

        <div className="flex items-center text-gray-500 text-sm">
          <div className="flex -space-x-2 mr-4">
            <div className="w-7 h-7 bg-green-100 rounded-full border-2 border-white flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="w-7 h-7 bg-blue-100 rounded-full border-2 border-white flex items-center justify-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
            <div className="w-7 h-7 bg-purple-100 rounded-full border-2 border-white flex items-center justify-center">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            </div>
          </div>
          <span>Trusted by thousands of professionals</span>
        </div>
      </div>
    </div>
  );
};

const RenderTitle = ({ step }: { step: AuthSteps }) => {
  if (step === "login") {
    return "Welcome back";
  } else if (step === "registration") {
    return "Get started today";
  }
  return "Tell us about yourself";
};

const RenderSubtitle = ({ step }: { step: AuthSteps }) => {
  if (step === "login") {
    return "Sign in to continue your AI journey";
  } else if (step === "registration") {
    return "Create your account and unlock the power of AI";
  }
  return "Customize your experience";
};

const RenderForm = ({
  step,
  registrationTokens,
  onSuccessfulRegistration,
  onSuccessfulProfileSetup,
}: {
  step: AuthSteps;
  registrationTokens: AuthTokens | null;
  onSuccessfulRegistration: (tokens: AuthResponse) => void;
  onSuccessfulProfileSetup: () => void;
}) => {
  if (step === "login") {
    return <LoginForm />;
  } else if (step === "registration") {
    return <RegistrationForm onSuccess={onSuccessfulRegistration} />;
  }
  return (
    <ProfileSetupForm
      onSuccess={onSuccessfulProfileSetup}
      registrationTokens={registrationTokens}
    />
  );
};

const RenderButton = ({
  step,
  handleButtonClick,
}: {
  step: AuthSteps;
  handleButtonClick: (nextStep: AuthSteps) => void;
}) => {
  if (step === "login") {
    return (
      <div className="text-center">
        <span className="text-gray-600">Don't have an account?</span>{" "}
        <Button
          variant="link"
          className="p-0 h-auto text-gray-900 font-semibold hover:text-gray-700"
          onClick={() => handleButtonClick("registration")}
        >
          Sign up for free
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </div>
    );
  } else if (step === "registration") {
    return (
      <div className="text-center">
        <span className="text-gray-600">Already have an account?</span>{" "}
        <Button
          variant="link"
          className="p-0 h-auto text-gray-900 font-semibold hover:text-gray-700"
          onClick={() => handleButtonClick("login")}
        >
          Sign in
        </Button>
      </div>
    );
  }
  return null;
};

export const AuthDialog = ({ isOpen }: { isOpen: boolean }) => {
  const { handleSetAuthTokens, handleSaveAuthTokens, handleSetUser } =
    useAuth();
  const [currentStep, setCurrentStep] = useState<AuthSteps>("login");
  const [registrationTokens, setRegistrationTokens] =
    useState<AuthTokens | null>(null);

  const { data: user, refetch } = useUser(
    registrationTokens?.access_token ?? null
  );

  const handleSetNextStep = (nextStep: AuthSteps) => {
    setCurrentStep(nextStep);
  };

  const handleRegisterSuccess = (tokens: AuthResponse) => {
    setRegistrationTokens(tokens);
    handleSetNextStep("profile-setup");
  };

  const handleProfileSetupSuccess = () => {
    if (registrationTokens) {
      handleSetAuthTokens(registrationTokens);
      handleSaveAuthTokens(registrationTokens);
      refetch();
    }
  };

  useEffect(() => {
    if (user) {
      handleSetUser(user);
    }
  }, [user]);

  return (
    <Dialog open={isOpen}>
      <DialogContent
        className="!max-w-[95vw] !w-[95vw] sm:!max-w-[1400px] sm:!w-[1400px] h-[90vh] p-0 overflow-hidden"
        showCloseButton={false}
      >
        <div className="flex h-full w-full">
          <AuthLeftPanel step={currentStep} />

          <div className="flex-1 flex flex-col justify-center p-12 bg-white min-w-[500px]">
            <div className="max-w-lg mx-auto w-full">
              <div className="text-center mb-10">
                <img
                  src={journeyAILogoFull}
                  alt="Journey AI Logo"
                  width={160}
                  className="mx-auto mb-8"
                />
                <DialogTitle className="text-3xl font-bold text-gray-900 mb-3">
                  <RenderTitle step={currentStep} />
                </DialogTitle>
                <DialogDescription className="text-gray-600 text-lg">
                  <RenderSubtitle step={currentStep} />
                </DialogDescription>
              </div>

              <div className="space-y-8">
                <RenderForm
                  step={currentStep}
                  registrationTokens={registrationTokens}
                  onSuccessfulRegistration={handleRegisterSuccess}
                  onSuccessfulProfileSetup={handleProfileSetupSuccess}
                />
              </div>

              <div className="mt-10">
                <RenderButton
                  step={currentStep}
                  handleButtonClick={handleSetNextStep}
                />
              </div>

              {(currentStep === "login" || currentStep === "registration") && (
                <div className="mt-10 pt-8 border-t border-gray-200">
                  <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                    <span className="flex items-center">
                      <span className="mr-2">🔒</span>
                      Secure & Private
                    </span>
                    <span>•</span>
                    <span className="flex items-center">
                      <span className="mr-2">⚡</span>
                      Instant Setup
                    </span>
                    <span>•</span>
                    <span className="flex items-center">
                      <span className="mr-2">🎯</span>
                      Personalized
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
