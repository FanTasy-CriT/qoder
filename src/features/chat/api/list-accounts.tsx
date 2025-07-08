import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Account } from "@/types/models";

type ListAccountsQuery = {
  is_general_assistant_account?: boolean;
};

type ListAccountsParams = {
  query?: ListAccountsQuery;
};

export type ListAccountsResponse = (Account & { id: string })[];

export const listAccounts = (
  params?: ListAccountsParams
): Promise<ListAccountsResponse> => {
  return api.get("/account", {
    params: params?.query,
  });
};

export const listAccountsQueryOptions = (params?: ListAccountsParams) => {
  return queryOptions({
    queryKey: ["accounts", params?.query],
    queryFn: () => listAccounts(params),
  });
};

type UseListAccountsOptions = {
  queryParams?: ListAccountsParams;
  queryConfig?: QueryConfig<typeof listAccountsQueryOptions>;
};

export const useListAccounts = ({
  queryParams,
  queryConfig,
}: UseListAccountsOptions) => {
  return useQuery({
    ...listAccountsQueryOptions(queryParams),
    ...queryConfig,
  });
};
