import { api } from "@/libs/axios";
import { type QueryConfig } from "@/libs/react-query";
import { queryOptions, useQuery } from "@tanstack/react-query";
import type { Message } from "@/types/models";

type ListOrganizationAccountSessionMessagesQuery = {
  organizationId: string;
  accountId: string;
  sessionId: string;
};

type ListOrganizationAccountSessionMessagesParams = {
  query: ListOrganizationAccountSessionMessagesQuery;
};

export type ListOrganizationAccountSessionMessagesResponse = Message & {
  id: string;
};

export const listOrganizationAccountSessionMessages = (
  params: ListOrganizationAccountSessionMessagesParams
): Promise<ListOrganizationAccountSessionMessagesResponse[]> => {
  console.log("listOrganizationAccountSessionMessages", params);
  return api.get("/message/org-messages", {
    params: {
      organization_id: params.query.organizationId,
      account_id: params.query.accountId,
      session_id: params.query.sessionId,
    },
  });
};

export const listOrganizationAccountSessionMessagesQueryOptions = (
  params: ListOrganizationAccountSessionMessagesParams
) => {
  return queryOptions({
    queryKey: [
      "organization",
      params.query.organizationId,
      "account",
      params.query.accountId,
      "session",
      params.query.sessionId,
      "messages",
    ],
    queryFn: () => listOrganizationAccountSessionMessages(params),
  });
};

type UseListOrganizationAccountSessionMessagesOptions = {
  queryParams: ListOrganizationAccountSessionMessagesParams;
  queryConfig?: QueryConfig<
    typeof listOrganizationAccountSessionMessagesQueryOptions
  >;
};

export const useListOrganizationAccountSessionMessages = ({
  queryParams,
  queryConfig,
}: UseListOrganizationAccountSessionMessagesOptions) => {
  return useQuery({
    ...listOrganizationAccountSessionMessagesQueryOptions(queryParams),
    ...queryConfig,
  });
};
