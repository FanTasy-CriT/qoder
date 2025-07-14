import { QueryClient } from "@tanstack/react-query";
import type { LoaderFunctionArgs } from "react-router";
import { getAccountQueryOptions } from "../api/get-account";

export const loader =
  (queryClient: QueryClient) =>
  async ({ params }: LoaderFunctionArgs) => {
    const accountId = params.accountId as string;

    await queryClient.ensureQueryData(getAccountQueryOptions({ accountId }));
    return { accountId };
  };
