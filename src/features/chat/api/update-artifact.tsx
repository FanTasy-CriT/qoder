import { api } from "@/libs/axios";
import type { MutationConfig } from "@/libs/react-query";

import type { Artifact } from "@/types/models";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type UpdateArtifactData = {
  artifactId: string;
  type?: string;
  origin_type?: "User" | "llm";
  title?: string;
  body?: string;
  account_id?: string;
};

export const updateArtifactApi = (
  data: UpdateArtifactData
): Promise<Artifact> => {
  const { artifactId, ...updateData } = data;
  return api.patch("/artifact/:artifactId", updateData, {
    urlParams: {
      ":artifactId": artifactId,
    },
  });
};

type UseUpdateArtifactMutationConfig = {
  mutationConfig?: MutationConfig<typeof updateArtifactApi>;
};

export const useUpdateArtifact = ({
  mutationConfig,
}: UseUpdateArtifactMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: updateArtifactApi,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: ["artifacts"],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
