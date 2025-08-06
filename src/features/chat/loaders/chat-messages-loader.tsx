import { QueryClient } from "@tanstack/react-query";
import type { LoaderFunctionArgs } from "react-router";
import { listOrganizationAccountSessionMessagesQueryOptions } from "../api/list-organization-account-session-messages";

export const loader =
  (queryClient: QueryClient) =>
  async ({ params, request }: LoaderFunctionArgs) => {
    const organizationId = params.organizationId as string;
    const accountId = params.accountId as string;
    const sessionId = params.sessionId as string;

    // Check if this is a temporary session
    const url = new URL(request.url);
    const isTemporary =
      sessionId.startsWith("temp-") || url.searchParams.get("temp") === "true";

    // Only fetch messages for real sessions, not temporary ones
    if (!isTemporary) {
      await queryClient.ensureQueryData(
        listOrganizationAccountSessionMessagesQueryOptions({
          query: {
            organizationId: organizationId,
            accountId: accountId,
            sessionId: sessionId,
          },
        })
      );
    }

    return { organizationId, accountId, sessionId };
  };
