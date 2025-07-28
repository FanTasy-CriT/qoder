import { api } from "@/libs/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type DeleteSessionQuery = {
  organization_id: string;
  account_id: string;
  session_id: string;
};

export type DeleteSessionMutationVariables = {
  query: DeleteSessionQuery;
};

export const deleteSessionApi = ({
  query,
}: DeleteSessionMutationVariables): Promise<void> =>
  api.delete(`/session/org-sessions/:sessionId`, {
    urlParams: {
      ":sessionId": query.session_id,
    },
    params: {
      organization_id: query.organization_id,
      account_id: query.account_id,
    },
  });

type UseDeleteSessionMutationConfig = {
  mutationConfig?: {
    onSuccess?: (
      data: void,
      variables: DeleteSessionMutationVariables,
      context: unknown
    ) => void;
    onError?: (error: Error) => void;
  };
};

export const useDeleteSession = ({
  mutationConfig,
}: UseDeleteSessionMutationConfig = {}) => {
  // const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation<void, Error, DeleteSessionMutationVariables>({
    mutationFn: ({ query }) => deleteSessionApi({ query }),
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
