import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import type { Account } from "@/types/models";

export type DeleteArtifactParams = {
  artifactId: string;
};

export const deleteArtifactApi = (
  data: DeleteArtifactParams
): Promise<Account> =>
  api.delete("/artifact/:artifactId", {
    urlParams: {
      ":artifactId": data.artifactId,
    },
  });

type UseDeleteArtifactMutationConfig = {
  mutationConfig?: MutationConfig<typeof deleteArtifactApi>;
};

export const useDeleteArtifact = ({
  mutationConfig,
}: UseDeleteArtifactMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: deleteArtifactApi,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: ["delete-artifact"],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
