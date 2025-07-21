import { api } from "@/libs/axios";
import type { Session, Base } from "@/types/models";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

export const updateSessionInput = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
});

export type UpdateSessionData = z.infer<typeof updateSessionInput>;

export type UpdateSessionMutationVariables = {
  sessionId: string;
  data: UpdateSessionData;
};

export const updateSessionApi = (
  sessionId: string,
  data: UpdateSessionData
): Promise<Session & Base> => api.patch(`/session/${sessionId}`, data);

type UseUpdateSessionMutationConfig = {
  mutationConfig?: {
    onSuccess?: (
      data: Session & Base,
      variables: UpdateSessionMutationVariables,
      context: unknown
    ) => void;
    onError?: (error: Error) => void;
  };
};

export const useUpdateSession = ({
  mutationConfig,
}: UseUpdateSessionMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation<Session & Base, Error, UpdateSessionMutationVariables>({
    mutationFn: ({ sessionId, data }) => updateSessionApi(sessionId, data),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: ["sessions"],
      });
      queryClient.invalidateQueries({
        queryKey: ["session"],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
