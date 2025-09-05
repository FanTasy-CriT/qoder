import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form } from "@/components/ui/react-hook-form-wrapper";
import { Button } from "@/components/ui/button";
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
  EyeIcon,
  EyeClosed,
  AlertCircleIcon,
  Mail,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useRegister, registerInput, type RegisterData } from "../api/register";
import type { AuthResponse } from "@/types/api";

export const RegistrationForm = ({
  onSuccess,
}: {
  onSuccess: (tokens: AuthResponse | { 
    verificationRequired: true; 
    email: string;
  }) => void;
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<null | string>(null);

  const registerMutation = useRegister({
    mutationConfig: {
      onSuccess: (data) => {
        // Check if verification is required
        if ('verification_required' in data && data.verification_required) {
          // Proceed to verification step with minimal data (email only)
          onSuccess({ 
            verificationRequired: true, 
            email: data.email
          });
        } else {
          onSuccess(data as AuthResponse);
        }
      },
      onError: (error) => {
        const errMessage = resolveAxiosError(error);
        setErrorMessage(errMessage);
      },
    },
  });
  const handleSubmit = (formValues: RegisterData) => {
    setErrorMessage(null);
    registerMutation.mutate(formValues);
  };

  return (
    <>
      {errorMessage && (
        <Alert className="mb-6" variant="destructive">
          <AlertCircleIcon className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
      <Form
        onSubmit={handleSubmit}
        schema={registerInput}
        options={{
          defaultValues: {
            email: "",
            password: "",
            confirm_password: "",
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
                        placeholder="Enter your email"
                        className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                        {...field}
                        disabled={registerMutation.isPending}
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
              name="password"
              render={({ field, fieldState: { error } }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Password
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password (min. 6 characters)"
                        className="pl-10 pr-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                        endIcon={
                          showPassword ? (
                            <EyeClosed
                              className="text-gray-400 hover:text-gray-600 cursor-pointer"
                              onClick={() => setShowPassword(false)}
                            />
                          ) : (
                            <EyeIcon
                              className="text-gray-400 hover:text-gray-600 cursor-pointer"
                              onClick={() => setShowPassword(true)}
                            />
                          )
                        }
                        {...field}
                        disabled={registerMutation.isPending}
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
              name="confirm_password"
              render={({ field, fieldState: { error } }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Confirm password
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="password"
                        placeholder="Confirm your password"
                        className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                        {...field}
                        disabled={registerMutation.isPending}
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
              disabled={registerMutation.isPending}
              className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base"
            >
              {registerMutation.isPending ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating Account...
                </div>
              ) : (
                "Create Account"
              )}
            </Button>

            <div className="text-center text-xs text-gray-500 pt-2">
              By creating an account, you agree to our{" "}
              <a
                href="#"
                className="text-gray-700 hover:text-gray-900 underline"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="#"
                className="text-gray-700 hover:text-gray-900 underline"
              >
                Privacy Policy
              </a>
            </div>
          </div>
        )}
      </Form>
    </>
  );
};
