import { useState } from "react";
import { AlertCircleIcon, EyeClosed, EyeIcon, Mail, Lock } from "lucide-react";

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
import { Form } from "@/components/ui/react-hook-form-wrapper";
import { useAuth } from "@/hooks/use-auth";
import { resolveAxiosError } from "@/utils/resolve-error";

import { useLogin, loginInput, type LoginData } from "../api/login";
import { ForgotPasswordForm } from "./forgot-password-form";

export const LoginForm = () => {
  const auth = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const loginMutation = useLogin({
    mutationConfig: {
      onSuccess: (data) => {
        auth.handleSetAuthTokens(data);
        auth.handleSaveAuthTokens(data);
      },
      onError: (error) => {
        const errMessage = resolveAxiosError(error);
        setErrorMessage(errMessage);
      },
    },
  });

  const handleSubmit = (formValues: LoginData) => {
    setErrorMessage(null);
    const formData = new FormData();
    formData.append("username", formValues.username);
    formData.append("password", formValues.password);
    loginMutation.mutate(formData);
  };

  if (showForgotPassword) {
    return (
      <ForgotPasswordForm onBackToLogin={() => setShowForgotPassword(false)} />
    );
  }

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
        schema={loginInput}
        options={{
          defaultValues: {
            username: "",
            password: "",
          },
        }}
      >
        {({ control }) => (
          <div className="space-y-6">
            <FormField
              control={control}
              name="username"
              render={({ field, fieldState: { error } }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Email address
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        placeholder="Enter your email address"
                        className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                        {...field}
                        disabled={loginMutation.isPending}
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
                        placeholder="Enter your password"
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
                        disabled={loginMutation.isPending}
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
              disabled={loginMutation.isPending}
              className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base"
            >
              {loginMutation.isPending ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Signing In...
                </div>
              ) : (
                "Sign In"
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Forgot your password?
              </button>
            </div>
          </div>
        )}
      </Form>
    </>
  );
};
