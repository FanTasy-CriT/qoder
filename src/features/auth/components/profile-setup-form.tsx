import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertCircleIcon,
  User,
  Users,
  Smile,
  Linkedin,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/react-hook-form-wrapper";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { resolveAxiosError } from "@/utils/resolve-error";
import {
  updateProfileInput,
  useUpdateProfile,
  useLinkedinSummarizer,
  type UpdateProfileData,
  type LinkedinSummarizerResponse,
} from "../api/profile-update";
import { useState } from "react";
import type { AuthTokens } from "@/types/api";

type ProcessingState = "idle" | "processing-linkedin" | "showing-summary";

export const ProfileSetupForm = ({
  onSuccess,
  registrationTokens,
}: {
  onSuccess: () => void;
  registrationTokens: AuthTokens | null;
}) => {
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const [processingState, setProcessingState] =
    useState<ProcessingState>("idle");
  const [linkedinSummary, setLinkedinSummary] = useState<string | null>(null);
  const [pendingFormValues, setPendingFormValues] =
    useState<UpdateProfileData | null>(null);

  const updateProfileMutation = useUpdateProfile({
    mutationConfig: {
      onSuccess: () => {
        console.log(
          "Profile update successful, processing state:",
          processingState
        );

        // Clear pending form values
        setPendingFormValues(null);

        // If we came from LinkedIn processing, show summary for 3 seconds then redirect
        if (processingState === "showing-summary") {
          console.log("Showing LinkedIn summary, redirecting in 3 seconds");
          setTimeout(() => {
            console.log(
              "LinkedIn summary timeout completed, calling onSuccess"
            );
            onSuccess();
          }, 3000);
        } else {
          // Normal flow, redirect immediately
          console.log(
            "Normal profile update flow, calling onSuccess immediately"
          );
          onSuccess();
        }
      },
      onError: (error) => {
        console.error("Profile update failed:", error);
        const errMessage = resolveAxiosError(error);
        setErrorMessage(errMessage);
        setPendingFormValues(null);
        setProcessingState("idle");
      },
    },
  });

  const linkedinSummarizerMutation = useLinkedinSummarizer({
    mutationConfig: {
      onSuccess: (data: LinkedinSummarizerResponse) => {
        console.log("LinkedIn summary successful:", data);
        setLinkedinSummary(data.data.summary);
        setProcessingState("showing-summary");

        // Now also update the profile with the form data (including LinkedIn URL)
        if (pendingFormValues && registrationTokens) {
          console.log("Updating profile with LinkedIn data");
          updateProfileMutation.mutate({
            ...pendingFormValues,
            access_token: registrationTokens.access_token,
          });
        } else {
          // If no pending form values, just proceed after showing summary
          console.log(
            "No pending form values, proceeding after LinkedIn summary"
          );
          setTimeout(() => {
            console.log(
              "LinkedIn summary timeout (no form) completed, calling onSuccess"
            );
            onSuccess();
          }, 3000);
        }
      },
      onError: (error) => {
        console.error("LinkedIn summarizer failed:", error);
        const errMessage = resolveAxiosError(error);
        setErrorMessage(errMessage);
        setProcessingState("idle");
        setPendingFormValues(null);
      },
    },
  });

  const handleSubmit = (formValues: UpdateProfileData) => {
    console.log("Profile setup form submitted:", formValues);
    setErrorMessage(null);

    if (!registrationTokens) {
      console.error("No registration tokens available");
      setErrorMessage("Session expired. Please try signing up again.");
      return;
    }

    // Check if LinkedIn URL is provided
    if (formValues.linkedin_url && formValues.linkedin_url.trim()) {
      console.log("Processing with LinkedIn URL");

      // Store form values for later profile update
      setPendingFormValues(formValues);

      // Determine the name to send
      let name: string;
      if (formValues.first_name && formValues.last_name) {
        name = `${formValues.first_name} ${formValues.last_name}`;
      } else if (formValues.first_name) {
        name = formValues.first_name;
      } else if (formValues.last_name) {
        name = formValues.last_name;
      } else if (formValues.nickname && formValues.nickname.trim()) {
        name = formValues.nickname;
      } else {
        name = "You";
      }

      // Start LinkedIn processing
      setProcessingState("processing-linkedin");
      linkedinSummarizerMutation.mutate({
        linkedin_url: formValues.linkedin_url,
        name,
        access_token: registrationTokens.access_token,
      });
    } else {
      console.log("Processing without LinkedIn URL");

      // Normal flow without LinkedIn
      updateProfileMutation.mutate({
        ...formValues,
        access_token: registrationTokens.access_token,
      });
    }
  };

  // LinkedIn Processing Animation Component
  const LinkedinProcessingAnimation = () => (
    <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-6">
        <div className="relative mb-8">
          {/* Animated LinkedIn icon */}
          <div className="w-20 h-20 mx-auto bg-blue-600 rounded-lg flex items-center justify-center mb-4 animate-pulse">
            <Linkedin className="h-10 w-10 text-white" />
          </div>

          {/* Sparkles animation */}
          <div className="absolute -top-2 -right-2">
            <Sparkles className="h-6 w-6 text-blue-500 animate-spin" />
          </div>
          <div className="absolute -bottom-2 -left-2">
            <Sparkles className="h-4 w-4 text-blue-400 animate-pulse" />
          </div>
          <div className="absolute top-1/2 -right-4">
            <Sparkles className="h-5 w-5 text-blue-300 animate-bounce" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Analyzing Your LinkedIn Profile
        </h2>
        <p className="text-gray-600 mb-6">
          We're reading through your professional experience to better
          understand your background...
        </p>

        {/* Progress dots */}
        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
          <div
            className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"
            style={{ animationDelay: "0.1s" }}
          ></div>
          <div
            className="w-3 h-3 bg-blue-300 rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>
      </div>
    </div>
  );

  // Summary Display Component
  const SummaryDisplay = () => (
    <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-6">
        <div className="mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Profile Analysis Complete!
          </h2>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 text-left mb-6 max-h-96 overflow-y-auto">
          <div
            className="text-gray-800 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{
              __html:
                linkedinSummary
                  ?.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                  .replace(/\n/g, "<br/>") || "",
            }}
          />
        </div>

        <p className="text-gray-600">Taking you to your dashboard...</p>
      </div>
    </div>
  );

  // Show processing animation
  if (processingState === "processing-linkedin") {
    return <LinkedinProcessingAnimation />;
  }

  // Show summary
  if (processingState === "showing-summary") {
    return <SummaryDisplay />;
  }

  return (
    <>
      {errorMessage && (
        <Alert className="mb-6" variant="destructive">
          <AlertCircleIcon className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="mb-6 text-center">
        <p className="text-gray-600 text-sm">
          Help us personalize your experience by telling us a bit about
          yourself. You can always update this information later.
        </p>
      </div>

      <Form
        onSubmit={handleSubmit}
        schema={updateProfileInput}
        options={{
          defaultValues: {
            first_name: "",
            last_name: "",
            nickname: "",
            linkedin_url: "",
          },
        }}
      >
        {({ control }) => (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={control}
                name="first_name"
                render={({ field, fieldState: { error } }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      First Name (optional)
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="First name"
                          className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                          {...field}
                          disabled={
                            updateProfileMutation.isPending ||
                            linkedinSummarizerMutation.isPending
                          }
                        />
                      </div>
                    </FormControl>
                    {error?.message && (
                      <FormDescription className="text-red-500 text-sm">
                        {error.message}
                      </FormDescription>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="last_name"
                render={({ field, fieldState: { error } }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Last Name (optional)
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Last name"
                          className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                          {...field}
                          disabled={
                            updateProfileMutation.isPending ||
                            linkedinSummarizerMutation.isPending
                          }
                        />
                      </div>
                    </FormControl>
                    {error?.message && (
                      <FormDescription className="text-red-500 text-sm">
                        {error.message}
                      </FormDescription>
                    )}
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name="nickname"
              render={({ field, fieldState: { error } }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Nickname (optional)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Smile className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="What should we call you?"
                        className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                        {...field}
                        disabled={
                          updateProfileMutation.isPending ||
                          linkedinSummarizerMutation.isPending
                        }
                      />
                    </div>
                  </FormControl>
                  <FormDescription className="text-gray-500 text-xs">
                    This is how Journey AI will address you in conversations
                  </FormDescription>
                  {error?.message && (
                    <FormDescription className="text-red-500 text-sm">
                      {error.message}
                    </FormDescription>
                  )}
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="linkedin_url"
              render={({ field, fieldState: { error } }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    LinkedIn Profile (optional)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Linkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-600" />
                      <Input
                        placeholder="https://linkedin.com/in/your-profile"
                        className="pl-10 h-12 border-gray-300 focus:border-blue-400 focus:ring-blue-400"
                        {...field}
                        disabled={
                          updateProfileMutation.isPending ||
                          linkedinSummarizerMutation.isPending
                        }
                      />
                    </div>
                  </FormControl>
                  <FormDescription className="text-gray-500 text-xs">
                    Add your LinkedIn profile for additional context that our AI
                    assistants will have access to
                  </FormDescription>
                  {error?.message && (
                    <FormDescription className="text-red-500 text-sm">
                      {error.message}
                    </FormDescription>
                  )}
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={
                updateProfileMutation.isPending ||
                linkedinSummarizerMutation.isPending
              }
              className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base mt-8"
            >
              {updateProfileMutation.isPending ||
              linkedinSummarizerMutation.isPending ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Setting up your profile...
                </div>
              ) : (
                "Complete Setup & Start Your Journey"
              )}
            </Button>
          </div>
        )}
      </Form>
    </>
  );
};
