import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { resolveAxiosError } from "@/utils/resolve-error";
import { AlertCircleIcon, Mail } from "lucide-react";
import { api } from "@/libs/axios";
import type { AuthResponse } from "@/types/api";

const verificationSchema = z.object({
  verification_code: z
    .string()
    .min(6, "Verification code must be 6 digits")
    .max(6, "Verification code must be 6 digits"),
});

type VerificationData = z.infer<typeof verificationSchema>;

const isAuthResponse = (obj: unknown): obj is AuthResponse => {
  if (typeof obj !== "object" || obj === null) return false;
  const rec = obj as Record<string, unknown>;
  return (
    typeof rec.access_token === "string" &&
    typeof rec.api_key === "string" &&
    typeof rec.token_type === "string"
  );
};

export const EmailVerificationForm = ({
  email,
  onSuccess,
}: {
  email: string;
  onSuccess: (tokens: AuthResponse) => void;
}) => {
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const form = useForm<VerificationData>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      verification_code: "",
    },
  });

  const handleVerification = async (data: VerificationData) => {
    setErrorMessage(null);
    setIsVerifying(true);

    try {
      // Send all necessary data to the backend to complete registration
      const result = await api.post("/auth/verify-and-complete-registration", {
        email,
        verification_code: data.verification_code,
      });

      if (!isAuthResponse(result)) {
        console.error("Unexpected verification response:", result);
        setErrorMessage("Verification completed, but we could not establish a session. Please try signing in.");
        return;
      }

      onSuccess(result);
      toast.success("Email verified and registration completed successfully!");
    } catch (error) {
      const errMessage = resolveAxiosError(error);
      setErrorMessage(errMessage);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    setErrorMessage(null);
    setIsResending(true);

    try {
      await api.post("/auth/resend-verification", {
        email,
      });

      setErrorMessage("Verification code resent successfully. Please check your email.");
    } catch (error) {
      const errMessage = resolveAxiosError(error);
      setErrorMessage(errMessage);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify your email</h2>
        <p className="text-gray-600">
          We've sent a 6-digit code to <span className="font-semibold">{email}</span>
        </p>
      </div>

      {errorMessage && (
        <Alert className="mb-6" variant="destructive">
          <AlertCircleIcon className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleVerification)} className="space-y-6">
          <FormField
            control={form.control}
            name="verification_code"
            render={({ field, fieldState: { error } }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Verification Code
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Enter 6-digit code"
                      className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                      {...field}
                      disabled={isVerifying}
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

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="submit"
              disabled={isVerifying}
              className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base"
            >
              {isVerifying ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Verifying...
                </div>
              ) : (
                "Verify Email"
              )}
            </Button>
          </div>
        </form>
      </Form>

      <div className="text-center">
        <p className="text-gray-600">
          Didn't receive the code?{" "}
          <Button
            variant="link"
            onClick={handleResendCode}
            disabled={isResending || isVerifying}
            className="p-0 h-auto text-gray-900 font-semibold hover:text-gray-700"
          >
            {isResending ? "Resending..." : "Resend Code"}
          </Button>
        </p>
      </div>
    </div>
  );
};
