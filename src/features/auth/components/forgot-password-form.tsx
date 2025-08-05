import { useState } from "react";
import {
  AlertCircleIcon,
  EyeClosed,
  EyeIcon,
  Mail,
  Lock,
  CheckCircle,
  KeyRound,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CodeInput } from "@/components/ui/code-input";
import { Form } from "@/components/ui/react-hook-form-wrapper";
import { resolveAxiosError } from "@/utils/resolve-error";

import {
  useRequestPasswordReset,
  useResetForgottenPassword,
  requestPasswordResetInput,
  type RequestPasswordResetData,
  type ResetForgottenPasswordData,
} from "../api/forgot-password";
import { z } from "zod";

interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
}

export const ForgotPasswordForm = ({
  onBackToLogin,
}: ForgotPasswordFormProps) => {
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const [successMessage, setSuccessMessage] = useState<null | string>(null);
  const [isResetSuccessful, setIsResetSuccessful] = useState(false);

  const requestResetMutation = useRequestPasswordReset({
    mutationConfig: {
      onSuccess: (data) => {
        setSuccessMessage(
          data.message || "Check your email for a 6-digit reset code"
        );
        setErrorMessage(null);
        setStep("reset");
      },
      onError: (error) => {
        const errMessage = resolveAxiosError(error);
        setErrorMessage(errMessage);
        setSuccessMessage(null);
      },
    },
  });

  const resetPasswordMutation = useResetForgottenPassword({
    mutationConfig: {
      onSuccess: (data) => {
        setSuccessMessage(
          data.message + " Please log in." ||
            "Password reset successful! Please log in."
        );
        setErrorMessage(null);
        setIsResetSuccessful(true);
        // Return to login after successful password reset
        setTimeout(() => {
          onBackToLogin();
        }, 2000); // Show success message for 2 seconds before redirecting
      },
      onError: (error) => {
        const errMessage = resolveAxiosError(error);
        setErrorMessage(errMessage);
        setSuccessMessage(null);
      },
    },
  });

  const handleEmailSubmit = (formValues: RequestPasswordResetData) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setEmail(formValues.email);
    requestResetMutation.mutate(formValues);
  };

  const handleResetSubmit = (formValues: {
    reset_code: string;
    new_password: string;
  }) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const resetData: ResetForgottenPasswordData = {
      email,
      reset_code: formValues.reset_code,
      new_password: formValues.new_password,
    };

    resetPasswordMutation.mutate(resetData);
  };

  // Step 1: Email input
  if (step === "email") {
    return (
      <>
        {errorMessage && (
          <Alert className="mb-6" variant="destructive">
            <AlertCircleIcon className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}
        {successMessage && (
          <Alert className="mb-6 border-green-200 bg-green-50 text-green-800">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        )}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Reset your password
          </h3>
          <p className="text-sm text-gray-600">
            Enter your email address and we'll send you instructions to reset
            your password.
          </p>
        </div>
        <Form
          onSubmit={handleEmailSubmit}
          schema={requestPasswordResetInput}
          options={{
            defaultValues: {
              email: "",
            },
          }}
        >
          {({ control }) => (
            <div className="space-y-6">
              <FormField
                control={control}
                name="email"
                render={({ field, fieldState: { error } }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      Email address
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          type="email"
                          placeholder="Enter your email address"
                          className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                          {...field}
                          disabled={requestResetMutation.isPending}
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

              <Button
                type="submit"
                disabled={requestResetMutation.isPending}
                className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base"
              >
                {requestResetMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sending Reset Email...
                  </div>
                ) : (
                  "Send Reset Email"
                )}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="text-sm text-gray-600 hover:text-gray-800 underline"
                >
                  Back to Login
                </button>
              </div>
            </div>
          )}
        </Form>
      </>
    );
  }

  // Step 2: Code and password input
  return (
    <>
      {errorMessage && (
        <Alert className="mb-6" variant="destructive">
          <AlertCircleIcon className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
      {successMessage && (
        <Alert className="mb-6 border-green-200 bg-green-50 text-green-800">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      )}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Reset your password
        </h3>
        <p className="text-sm text-gray-600">
          Enter the 6-digit code sent to{" "}
          <span className="font-medium">{email}</span> and your new password.
        </p>
      </div>
      <Form
        key="password-reset-form"
        onSubmit={handleResetSubmit}
        schema={z.object({
          reset_code: z
            .string()
            .regex(/^\d{6}$/, "Please enter a valid 6-digit code."),
          new_password: z
            .string()
            .min(8, "Password must be at least 8 characters long."),
        })}
        options={{
          defaultValues: {
            reset_code: "",
            new_password: "",
          },
        }}
      >
        {({ control, setValue, watch }) => {
          const codeValue = watch("reset_code") || "";

          return (
            <div className="space-y-6">
              <FormField
                control={control}
                name="reset_code"
                render={({ fieldState: { error } }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      <div className="flex items-center gap-2">
                        <KeyRound className="h-4 w-4" />
                        Verification Code
                      </div>
                    </FormLabel>
                    <FormControl>
                      <CodeInput
                        value={codeValue}
                        onChange={(value) => setValue("reset_code", value)}
                        disabled={
                          isResetSuccessful || resetPasswordMutation.isPending
                        }
                        className="mt-2"
                      />
                    </FormControl>
                    {error?.message && (
                      <FormDescription className="text-red-500 text-sm text-center">
                        {error.message}
                      </FormDescription>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="new_password"
                render={({ field, fieldState: { error } }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">
                      New Password
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          type={showNewPassword ? "text" : "password"}
                          placeholder="Enter your new password"
                          className="pl-10 pr-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                          endIcon={
                            showNewPassword ? (
                              <EyeClosed
                                className={`text-gray-400 ${
                                  isResetSuccessful
                                    ? "cursor-not-allowed"
                                    : "hover:text-gray-600 cursor-pointer"
                                }`}
                                onClick={() =>
                                  !isResetSuccessful &&
                                  setShowNewPassword(false)
                                }
                              />
                            ) : (
                              <EyeIcon
                                className={`text-gray-400 ${
                                  isResetSuccessful
                                    ? "cursor-not-allowed"
                                    : "hover:text-gray-600 cursor-pointer"
                                }`}
                                onClick={() =>
                                  !isResetSuccessful && setShowNewPassword(true)
                                }
                              />
                            )
                          }
                          {...field}
                          disabled={
                            isResetSuccessful || resetPasswordMutation.isPending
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

              <Button
                type="submit"
                disabled={
                  isResetSuccessful ||
                  resetPasswordMutation.isPending ||
                  codeValue.length !== 6
                }
                className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base"
              >
                {resetPasswordMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Resetting Password...
                  </div>
                ) : isResetSuccessful ? (
                  "Password Reset Successfully"
                ) : (
                  "Reset Password"
                )}
              </Button>

              <div className="text-center space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setErrorMessage(null);
                    setSuccessMessage(null);
                    setIsResetSuccessful(false);
                  }}
                  disabled={isResetSuccessful}
                  className={`text-sm underline ${
                    isResetSuccessful
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  Back to Email
                </button>
                <span className="text-gray-300">|</span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setSuccessMessage(null);
                    requestResetMutation.mutate({ email });
                  }}
                  disabled={requestResetMutation.isPending || isResetSuccessful}
                  className={`text-sm underline ${
                    requestResetMutation.isPending || isResetSuccessful
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {requestResetMutation.isPending
                    ? "Sending..."
                    : "Resend Code"}
                </button>
              </div>
            </div>
          );
        }}
      </Form>
    </>
  );
};
