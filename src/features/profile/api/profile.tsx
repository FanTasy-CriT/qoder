import { api } from "@/libs/axios";
import { type MutationConfig, type QueryConfig } from "@/libs/react-query";
import type { Profile } from "@/types/models";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

/**
 * Input schema for updating profile
 */
export const updateProfileInput = z.object({
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  nickname: z.string().optional(),
  gender: z.string().optional(),
  birth_date: z.string().optional(),
  bio: z.string().optional(),
  interests: z.array(z.string()).optional(),
  location: z.string().optional(),
  occupation: z.string().optional(),
  personality_traits: z.array(z.string()).optional(),
  communication_style: z.string().optional(),
  goals: z.array(z.string()).optional(),
  preferences: z.record(z.unknown()).optional(),
  favorite_assistants: z.array(z.string()).optional(),
  linkedin_url: z.string().optional(),
  linkedin_summary: z.string().optional(),
});

/**
 * Input type for updating profile
 */
export type UpdateProfileData = z.infer<typeof updateProfileInput>;

/**
 * Query params for useProfile
 */
type UseProfileQueryParams = {
  queryConfig?: QueryConfig<typeof getProfile>;
};

/**
 * Config for useUpdateProfile mutation
 */
type UseUpdateProfileMutationConfig = {
  mutationConfig?: MutationConfig<typeof updateProfileApi>;
};

/**
 * API call to get current user profile
 */
export const getProfile = (): Promise<Profile> => {
  return api.get("/profile/");
};

/**
 * API call to update profile
 */
export const updateProfileApi = (data: UpdateProfileData): Promise<Profile> =>
  api.patch("/profile/", data);

/**
 * Query hook to get current user profile
 */
export const useProfile = ({ queryConfig }: UseProfileQueryParams = {}) => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    ...queryConfig,
  });
};

/**
 * Mutation hook to update profile
 */
export const useUpdateProfile = ({
  mutationConfig,
}: UseUpdateProfileMutationConfig = {}) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: updateProfileApi,
    onSuccess: (...args) => {
      // Invalidate profile query to refetch updated data
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      // Also invalidate user query since it contains profile data
      queryClient.invalidateQueries({ queryKey: ["user"] });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
