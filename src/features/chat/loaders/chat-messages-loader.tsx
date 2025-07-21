import { QueryClient } from "@tanstack/react-query";
import type { LoaderFunctionArgs } from "react-router";
import { listMessagesQueryOptions } from "../api/list-messages";

export const loader =
  (queryClient: QueryClient) =>
  async ({ params, request }: LoaderFunctionArgs) => {
    const accountId = params.accountId as string;
    const sessionId = params.sessionId as string;

    // Check if this is a temporary session
    const url = new URL(request.url);
    const isTemporary =
      sessionId.startsWith("temp-") || url.searchParams.get("temp") === "true";

    // Only fetch messages for real sessions, not temporary ones
    if (!isTemporary) {
      await queryClient.ensureQueryData(
        listMessagesQueryOptions({
          query: {
            account_id: accountId,
            session_id: sessionId,
          },
        })
      );
    }

    return { accountId, sessionId };
  };
