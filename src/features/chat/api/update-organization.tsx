import { api } from "@/libs/axios";
import type { Base, Organization } from "@/types/models";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

export const updateOrganizationInput = z.object({
  name: z.string().min(1, "Organization name cannot be empty").optional(),
  description: z.string().nullable().optional(),
});

export type UpdateOrganizationData = z.infer<typeof updateOrganizationInput>;
export type UpdateOrganizationResponse = Organization & Base;

export type UpdateOrganizationVariables = {
  organizationId: string;
  data: UpdateOrganizationData;
};

export const updateOrganizationApi = ({
  organizationId,
  data,
}: UpdateOrganizationVariables): Promise<UpdateOrganizationResponse> => {
  return api.patch(`/organization/:organization_id`, data, {
    urlParams: {
      ":organization_id": organizationId,
    },
  });
};

type UseUpdateOrganizationOptions = {
  mutationConfig?: {
    onSuccess?: (
      data: UpdateOrganizationResponse,
      variables: UpdateOrganizationVariables,
      context: unknown
    ) => void;
    onError?: (error: Error) => void;
  };
};

export const useUpdateOrganization = ({
  mutationConfig,
}: UseUpdateOrganizationOptions = {}) => {
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation<
    UpdateOrganizationResponse,
    Error,
    UpdateOrganizationVariables
  >({
    mutationFn: ({ organizationId, data }) =>
      updateOrganizationApi({ organizationId, data }),
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    ...restConfig,
  });
};
