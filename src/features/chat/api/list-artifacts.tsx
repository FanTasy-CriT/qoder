import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Artifact } from "@/types/models";

type ListArtifactsQuery = {
  account_id: string;
};

type ListArtifactsParams = {
  query?: ListArtifactsQuery;
};

export type ListArtifactsResponse = Artifact & { id: string };

export const listArtifactsCategories = (
  params?: ListArtifactsParams
): Promise<ListArtifactsResponse[]> => {
  return api.get("/artifact", {
    params: params?.query,
  });
};

export const listArtifactsQueryOptions = (params?: ListArtifactsParams) => {
  return queryOptions({
    queryKey: ["artifacts", params],
    queryFn: () => listArtifactsCategories(params),
  });
};

type UseListArtifactsOptions = {
  queryParams?: ListArtifactsParams;
  queryConfig?: QueryConfig<typeof listArtifactsQueryOptions>;
};

export const useListArtifacts = ({
  queryParams,
  queryConfig,
}: UseListArtifactsOptions = {}) => {
  return useQuery({
    ...listArtifactsQueryOptions(queryParams),
    ...queryConfig,
  });
};
