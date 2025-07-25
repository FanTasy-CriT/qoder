import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import type { Base, Organization } from "@/types/models";

export type ListUserOrganizationsResponse = Organization & Base;

export const listUserOrganizations = (): Promise<
  ListUserOrganizationsResponse[]
> => {
  return api.get(`/organization/`);
};

export const listUserOrganizationsOptions = () => {
  return queryOptions({
    queryKey: ["organization"],
    queryFn: () => listUserOrganizations(),
  });
};

type UseListUserOrganizationsOptions = {
  queryConfig?: QueryConfig<typeof listUserOrganizationsOptions>;
};

export const useListUserOrganizations = ({
  queryConfig,
}: UseListUserOrganizationsOptions) => {
  return useQuery({
    ...listUserOrganizationsOptions(),
    ...queryConfig,
  });
};
