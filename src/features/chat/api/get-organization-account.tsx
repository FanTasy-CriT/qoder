import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Base, Organization } from "@/types/models";

type GetOrganizationAccountParams = {
  organizationId: string;
  accountId: string;
};

export type GetOrganizationAccountResponse = Organization & Base;

export const getOrganizationAccount = ({
  organizationId,
  accountId,
}: GetOrganizationAccountParams): Promise<GetOrganizationAccountResponse> => {
  return api.get(`/organization/:organization_id/account/:account_id`, {
    urlParams: {
      ":organization_id": organizationId,
      ":account_id": accountId,
    },
  });
};

export const getOrganizationAccountOptions = ({
  organizationId,
  accountId,
}: GetOrganizationAccountParams) => {
  return queryOptions({
    queryKey: ["organization", organizationId, "account", accountId],
    queryFn: () => getOrganizationAccount({ organizationId, accountId }),
  });
};

type UseGetOrganizationAccountOptions = {
  queryParams: GetOrganizationAccountParams;
  queryConfig?: QueryConfig<typeof getOrganizationAccountOptions>;
};

export const useGetOrganizationAccount = ({
  queryParams,
  queryConfig,
}: UseGetOrganizationAccountOptions) => {
  return useQuery({
    ...getOrganizationAccountOptions(queryParams),
    ...queryConfig,
  });
};
