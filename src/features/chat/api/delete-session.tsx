import { api } from "@/libs/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export type DeleteSessionMutationVariables = {
  sessionId: string;
};

export const deleteSessionApi = (sessionId: string): Promise<void> =>
  api.delete(`/session/${sessionId}`);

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
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation<void, Error, DeleteSessionMutationVariables>({
    mutationFn: ({ sessionId }) => deleteSessionApi(sessionId),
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
