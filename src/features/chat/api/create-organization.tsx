import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import type { Account, Base, Organization } from "@/types/models";

type CreateOrganizationData = {
  name: string;
  description: string | null;
  account_name: string | null;
  account_description: string | null;
};

export type CreateOrganizationResponse = {
  organization: Organization & Base;
  account: Account & Base;
};

export const createOrganizationApi = (
  data: CreateOrganizationData
): Promise<CreateOrganizationResponse> => api.post("/organization", data);

type UseCreateOrganizationMutationConfig = {
  mutationConfig?: MutationConfig<typeof createOrganizationApi>;
};

export const useCreateOrganization = ({
  mutationConfig,
}: UseCreateOrganizationMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: createOrganizationApi,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: ["organization"],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
