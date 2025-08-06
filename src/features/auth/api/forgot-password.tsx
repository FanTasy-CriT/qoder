import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

// Step 1: Request password reset
export const requestPasswordResetInput = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export type RequestPasswordResetData = z.infer<
  typeof requestPasswordResetInput
>;

export const requestPasswordResetApi = (
  data: RequestPasswordResetData
): Promise<{ message: string }> => api.post("/auth/forgot-password", data);

type UseRequestPasswordResetMutationConfig = {
  mutationConfig?: MutationConfig<typeof requestPasswordResetApi>;
};

export const useRequestPasswordReset = ({
  mutationConfig,
}: UseRequestPasswordResetMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: requestPasswordResetApi,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: [],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};

// Step 2: Reset password with 6-digit code
export const resetForgottenPasswordInput = z.object({
  email: z.string().email("Please enter a valid email address."),
  reset_code: z
    .string()
    .regex(/^\d{6}$/, "Reset code must be exactly 6 digits."),
  new_password: z
    .string()
    .min(8, "Password must be at least 8 characters long."),
});

export type ResetForgottenPasswordData = z.infer<
  typeof resetForgottenPasswordInput
>;

export const resetForgottenPasswordApi = (
  data: ResetForgottenPasswordData
): Promise<{ message: string }> =>
  api.post("/auth/reset-forgotten-password", data);

type UseResetForgottenPasswordMutationConfig = {
  mutationConfig?: MutationConfig<typeof resetForgottenPasswordApi>;
};

export const useResetForgottenPassword = ({
  mutationConfig,
}: UseResetForgottenPasswordMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: resetForgottenPasswordApi,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: [],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
