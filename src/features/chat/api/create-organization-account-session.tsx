import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import type { Session } from "@/types/models";

export const createOrganizationAccountSessionInput = z.object({
  title: z.string(),
  summary: z.string(),
});

export type CreateOrganizationAccountSessionData = z.infer<
  typeof createOrganizationAccountSessionInput
> & { assistant_id: string };

export type CreateOrganizationAccountSessionQuery = {
  organizationId: string;
  accountId: string;
};

export type CreateOrganizationAccountSessionParams = {
  query: CreateOrganizationAccountSessionQuery;
};

export type CreateOrganizationAccountSessionVariables = {
  data: CreateOrganizationAccountSessionData;
  params: CreateOrganizationAccountSessionParams;
};

export const createOrganizationAccountSessionApi = (
  data: CreateOrganizationAccountSessionData,
  params: CreateOrganizationAccountSessionParams
): Promise<Session> =>
  api.post("/session/org-sessions", data, {
    params: {
      organization_id: params.query.organizationId,
      account_id: params.query.accountId,
    },
  });

type UseCreateOrganizationAccountSessionMutationConfig = {
  mutationConfig?: MutationConfig<
    (variables: CreateOrganizationAccountSessionVariables) => Promise<Session>
  >;
};

export const useCreateOrganizationAccountSession = ({
  mutationConfig,
}: UseCreateOrganizationAccountSessionMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation<Session, Error, CreateOrganizationAccountSessionVariables>(
    {
      mutationFn: ({ data, params }) =>
        createOrganizationAccountSessionApi(data, params),
      onSuccess: (...args) => {
        queryClient.invalidateQueries({
          queryKey: ["organization"],
        });
        onSuccess?.(...args);
      },
      ...restConfig,
    }
  );
};
