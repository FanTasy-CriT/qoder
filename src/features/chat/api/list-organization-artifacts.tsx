import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Artifact } from "@/types/models";

export type ListOrganizationArtifactsResponse = Artifact & { id: string };

export const listOrganizationArtifacts = (): Promise<
  ListOrganizationArtifactsResponse[]
> => {
  return api.get("/artifact/organization");
};

export const listOrganizationArtifactsQueryOptions = () => {
  return queryOptions({
    queryKey: ["organization-artifacts"],
    queryFn: () => listOrganizationArtifacts(),
  });
};

type UseListOrganizationArtifactsOptions = {
  queryConfig?: QueryConfig<typeof listOrganizationArtifactsQueryOptions>;
};

export const useListOrganizationArtifacts = ({
  queryConfig,
}: UseListOrganizationArtifactsOptions = {}) => {
  return useQuery({
    ...listOrganizationArtifactsQueryOptions(),
    ...queryConfig,
  });
};
