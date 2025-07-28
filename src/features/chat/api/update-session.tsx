import { api } from "@/libs/axios";
import type { Session, Base } from "@/types/models";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

export const updateSessionInput = z.object({
  title: z.string().optional(),
  summary: z.string().optional(),
});

export type UpdateSessionData = z.infer<typeof updateSessionInput>;

export type UpdateSessionQuery = {
  organization_id: string;
  account_id: string;
  session_id: string;
};
export type UpdateSessionMutationVariables = {
  query: UpdateSessionQuery;
  data: UpdateSessionData;
};

export const updateSessionApi = ({
  query,
  data,
}: UpdateSessionMutationVariables): Promise<Session & Base> =>
  api.patch(`/session/org-sessions/:sessionId`, data, {
    urlParams: {
      ":sessionId": query.session_id,
    },
    params: {
      organization_id: query.organization_id,
      account_id: query.account_id,
    },
  });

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
    mutationFn: ({ query, data }) => updateSessionApi({ query, data }),
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
