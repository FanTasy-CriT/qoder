import { api } from "@/libs/axios";
import type { MutationConfig } from "@/libs/react-query";

import type { Artifact } from "@/types/models";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type CreateArtifactData = {
  type: string;
  origin_type: "User" | "llm";
  title: string;
  body: string;
  is_parent: boolean;
  parent_id?: string | null;
  session_id?: string | null;
  assistant_id?: string | null;
  account_id?: string | null;
  is_organization_scoped?: boolean;
  organization_id?: string | null;
};

export const createArtifactApi = (
  data: CreateArtifactData
): Promise<Artifact> => api.post("/artifact", data);

type UseCreateArtifactMutationConfig = {
  mutationConfig?: MutationConfig<typeof createArtifactApi>;
};

export const useCreateArtifact = ({
  mutationConfig,
}: UseCreateArtifactMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: createArtifactApi,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: ["create-artifact"],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
