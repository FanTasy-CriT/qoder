import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Session, Base } from "@/types/models";

type ListOrganizationAccountSessionsQuery = {
  organization_id: string;
  account_id: string;
};

type ListOrganizationAccountSessionsParams = {
  query: ListOrganizationAccountSessionsQuery;
};

export type ListOrganizationAccountSessionsResponse = Session & Base;

export const listOrganizationAccountSessions = (
  params: ListOrganizationAccountSessionsParams
): Promise<ListOrganizationAccountSessionsResponse[]> => {
  return api.get(`/session/org-sessions`, {
    params: params.query,
  });
};

export const listOrganizationAccountSessionsQueryOptions = (
  params: ListOrganizationAccountSessionsParams
) => {
  return queryOptions({
    queryKey: [
      "organization",
      params.query.organization_id,
      "account",
      params.query.account_id,
      "sessions",
    ],
    queryFn: () => listOrganizationAccountSessions(params),
  });
};

type UseListOrganizationAccountSessionsOptions = {
  queryParams: ListOrganizationAccountSessionsParams;
  queryConfig?: QueryConfig<typeof listOrganizationAccountSessionsQueryOptions>;
};

export const useListOrganizationAccountSessions = ({
  queryParams,
  queryConfig,
}: UseListOrganizationAccountSessionsOptions) => {
  return useQuery({
    ...listOrganizationAccountSessionsQueryOptions(queryParams),
    ...queryConfig,
  });
};
