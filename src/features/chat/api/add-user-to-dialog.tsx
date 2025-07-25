import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "@/libs/axios";
import { type MutationConfig } from "@/libs/react-query";
import type { Base } from "@/types/models";

export const addUserToOrganizationInput = z.object({
  user_email: z.string().email("Please enter a valid email address"),
  role: z.string().min(1, "Role is required"),
});

export type AddUserToOrganizationData = z.infer<
  typeof addUserToOrganizationInput
>;

export type AddUserToOrganizationParams = {
  organizationId: string;
};

export type AddUserToOrganizationVariables = {
  data: AddUserToOrganizationData;
  params: AddUserToOrganizationParams;
};

export type AddUserToOrganizationResponse = {
  user_email: string;
  role: string;
} & Base;

export const addUserToOrganizationApi = (
  data: AddUserToOrganizationData,
  params: AddUserToOrganizationParams
): Promise<AddUserToOrganizationResponse> =>
  api.post(`/organization/${params.organizationId}/members`, data);

type UseAddUserToOrganizationMutationConfig = {
  mutationConfig?: MutationConfig<
    (
      variables: AddUserToOrganizationVariables
    ) => Promise<AddUserToOrganizationResponse>
  >;
};

export const useAddUserToOrganization = ({
  mutationConfig,
}: UseAddUserToOrganizationMutationConfig) => {
  const queryClient = useQueryClient();

  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation<
    AddUserToOrganizationResponse,
    Error,
    AddUserToOrganizationVariables
  >({
    mutationFn: ({ data, params }) => addUserToOrganizationApi(data, params),
    onSuccess: (...args) => {
      queryClient.invalidateQueries({
        queryKey: ["organization"],
      });
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
