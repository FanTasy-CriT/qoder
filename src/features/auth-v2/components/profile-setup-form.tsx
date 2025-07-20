import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircleIcon, User, Users, Smile } from "lucide-react";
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
  type UpdateProfileData,
} from "../api/profile-update";
import { useState } from "react";
import type { AuthTokens } from "@/types/api";

export const ProfileSetupForm = ({
  onSuccess,
  registrationTokens,
}: {
  onSuccess: () => void;
  registrationTokens: AuthTokens | null;
}) => {
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const updateProfileMutation = useUpdateProfile({
    mutationConfig: {
      onSuccess: () => {
        onSuccess();
      },
      onError: (error) => {
        const errMessage = resolveAxiosError(error);
        setErrorMessage(errMessage);
      },
    },
  });
  const handleSubmit = (formValues: UpdateProfileData) => {
    setErrorMessage(null);
    if (registrationTokens) {
      updateProfileMutation.mutate({
        ...formValues,
        access_token: registrationTokens.access_token,
      });
    }
  };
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
                          disabled={updateProfileMutation.isPending}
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
                          disabled={updateProfileMutation.isPending}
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
                    Nickname
                    <span className="text-red-500 ml-1">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Smile className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="What should we call you?"
                        className="pl-10 h-12 border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                        {...field}
                        disabled={updateProfileMutation.isPending}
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

            <Button
              type="submit"
              disabled={updateProfileMutation.isPending}
              className="w-full h-12 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base mt-8"
            >
              {updateProfileMutation.isPending ? (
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
