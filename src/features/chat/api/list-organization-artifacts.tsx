import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Artifact } from "@/types/models";

export type ListOrganizationArtifactsResponse = Artifact & { id: string };

type ListOrganizationArtifactsParams = {
  organizationId: string;
};

export const listOrganizationArtifacts = ({
  organizationId,
}: ListOrganizationArtifactsParams): Promise<
  ListOrganizationArtifactsResponse[]
> => {
  return api.get("/artifact/organization/:organization_id", {
    urlParams: {
      ":organization_id": organizationId,
    },
  });
};

export const listOrganizationArtifactsQueryOptions = ({
  organizationId,
}: ListOrganizationArtifactsParams) => {
  return queryOptions({
    queryKey: ["organization-artifacts", organizationId],
    queryFn: () => listOrganizationArtifacts({ organizationId }),
  });
};

type UseListOrganizationArtifactsOptions = {
  queryParams: ListOrganizationArtifactsParams;
  queryConfig?: QueryConfig<typeof listOrganizationArtifactsQueryOptions>;
};

export const useListOrganizationArtifacts = ({
  queryParams,
  queryConfig,
}: UseListOrganizationArtifactsOptions) => {
  return useQuery({
    ...listOrganizationArtifactsQueryOptions(queryParams),
    ...queryConfig,
  });
};
