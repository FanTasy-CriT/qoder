import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import type { Account } from "@/types/models";

export const createOrganizationAccountInput = z.object({
  name: z.string().min(1, "Account name is required"),
  description: z.string().min(1, "Account description is required"),
});

export type CreateOrganizationAccountData = z.infer<
  typeof createOrganizationAccountInput
>;

export type CreateOrganizationAccountQuery = {
  organizationId: string;
};

export type CreateOrganizationAccountParams = {
  query: CreateOrganizationAccountQuery;
};

export type CreateOrganizationAccountVariables = {
  data: CreateOrganizationAccountData;
  params: CreateOrganizationAccountParams;
};

export const createOrganizationAccountApi = (
  data: CreateOrganizationAccountData,
  params: CreateOrganizationAccountParams
): Promise<Account> =>
  api.post("/account/org-accounts", data, {
    params: {
      organization_id: params.query.organizationId,
    },
  });

type UseCreateOrganizationAccountMutationConfig = {
  mutationConfig?: MutationConfig<
    (variables: CreateOrganizationAccountVariables) => Promise<Account>
  >;
};

export const useCreateOrganizationAccount = ({
  mutationConfig,
}: UseCreateOrganizationAccountMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation<Account, Error, CreateOrganizationAccountVariables>({
    mutationFn: ({ data, params }) =>
      createOrganizationAccountApi(data, params),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: ["create-account-organization"],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
