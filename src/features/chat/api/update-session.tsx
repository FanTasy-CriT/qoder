import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import type { Session, Base } from "@/types/models";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

export const updateSessionInput = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
});

export type UpdateSessionData = z.infer<typeof updateSessionInput>;

export const updateSessionApi = (
  sessionId: string,
  data: UpdateSessionData
): Promise<Session & Base> => api.patch(`/session/${sessionId}`, data);

type UseUpdateSessionMutationConfig = {
  mutationConfig?: MutationConfig<typeof updateSessionApi>;
};

export const useUpdateSession = ({
  mutationConfig,
}: UseUpdateSessionMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: ({
      sessionId,
      data,
    }: {
      sessionId: string;
      data: UpdateSessionData;
    }) => updateSessionApi(sessionId, data),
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
