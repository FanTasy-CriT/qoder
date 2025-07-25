import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Base, Organization } from "@/types/models";

type ListOrganizationAccountParams = {
  organizationId: string;
};

export type ListOrganizationAccountsResponse = Organization & Base;

export const listOrganizationAccounts = ({
  organizationId,
}: ListOrganizationAccountParams): Promise<
  ListOrganizationAccountsResponse[]
> => {
  return api.get(`/organization/:organization_id/account`, {
    urlParams: {
      ":organization_id": organizationId,
    },
  });
};

export const listOrganizationAccountsOptions = ({
  organizationId,
}: ListOrganizationAccountParams) => {
  return queryOptions({
    queryKey: ["organization", organizationId, "accounts"],
    queryFn: () => listOrganizationAccounts({ organizationId: organizationId }),
  });
};

type UseListOrganizationAccountsOptions = {
  queryParams: ListOrganizationAccountParams;
  queryConfig?: QueryConfig<typeof listOrganizationAccountsOptions>;
};

export const useListOrganizationAccounts = ({
  queryParams,
  queryConfig,
}: UseListOrganizationAccountsOptions) => {
  return useQuery({
    ...listOrganizationAccountsOptions(queryParams),
    ...queryConfig,
  });
};
