import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Base, Organization } from "@/types/models";

type GetUserOrganizationParams = {
  organizationId: string;
};

export type GetUserOrganizationResponse = Organization & Base;

export const getUserOrganization = ({
  organizationId,
}: GetUserOrganizationParams): Promise<GetUserOrganizationResponse> => {
  return api.get(`/organization/:organization_id`, {
    urlParams: {
      ":organization_id": organizationId,
    },
  });
};

export const getUserOrganizationOptions = ({
  organizationId,
}: GetUserOrganizationParams) => {
  return queryOptions({
    queryKey: ["organization", organizationId],
    queryFn: () => getUserOrganization({ organizationId: organizationId }),
  });
};

type UseGetUserOrganizationOptions = {
  queryParams: GetUserOrganizationParams;
  queryConfig?: QueryConfig<typeof getUserOrganizationOptions>;
};

export const useGetUserOrganization = ({
  queryParams,
  queryConfig,
}: UseGetUserOrganizationOptions) => {
  return useQuery({
    ...getUserOrganizationOptions(queryParams),
    ...queryConfig,
  });
};
