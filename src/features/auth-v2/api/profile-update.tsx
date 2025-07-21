import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import type { ProfileRead } from "@/types/api";

import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

/**
 * Input schema for updating profile during registration
 */
export const updateProfileInput = z.object({
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  nickname: z.string().min(1, "Nickname is required"),
  linkedin_url: z
    .string()
    .url("Please enter a valid LinkedIn URL")
    .optional()
    .or(z.literal("")),
});

/**
 * Input type for updating profile during registration
 */
export type UpdateProfileData = z.infer<typeof updateProfileInput> & {
  access_token: string;
};

/**
 * API call to update profile during registration
 */
export const updateProfileApi = (
  data: UpdateProfileData
): Promise<ProfileRead> =>
  api.patch("/profile", data, {
    headers: {
      Authorization: `Bearer ${data.access_token}`,
    },
  });

/**
 * Config for useUpdateProfile mutation
 */
type UseUpdateProfileMutationConfig = {
  mutationConfig?: MutationConfig<typeof updateProfileApi>;
};

/**
 * Mutation hook to update profile during registration
 */
export const useUpdateProfile = ({
  mutationConfig,
}: UseUpdateProfileMutationConfig) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: updateProfileApi,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};

/**
 * Input schema for LinkedIn summarizer
 */
export const linkedinSummarizerInput = z.object({
  linkedin_url: z.string().url("Please enter a valid LinkedIn URL"),
  name: z.string().min(1, "Name is required"),
});

/**
 * Input type for LinkedIn summarizer
 */
export type LinkedinSummarizerData = z.infer<typeof linkedinSummarizerInput> & {
  access_token: string;
};

/**
 * Response type for LinkedIn summarizer
 */
export type LinkedinSummarizerResponse = {
  data: {
    summary: string;
  };
};

/**
 * API call to summarize LinkedIn profile
 */
export const linkedinSummarizerApi = (
  data: LinkedinSummarizerData
): Promise<LinkedinSummarizerResponse> =>
  api.post(
    "/profile/summarize-linkedin",
    {
      linkedin_url: data.linkedin_url,
      name: data.name,
    },
    {
      headers: {
        Authorization: `Bearer ${data.access_token}`,
      },
    }
  );

/**
 * Config for useLinkedinSummarizer mutation
 */
type UseLinkedinSummarizerMutationConfig = {
  mutationConfig?: MutationConfig<typeof linkedinSummarizerApi>;
};

/**
 * Mutation hook to summarize LinkedIn profile
 */
export const useLinkedinSummarizer = ({
  mutationConfig,
}: UseLinkedinSummarizerMutationConfig) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: linkedinSummarizerApi,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
