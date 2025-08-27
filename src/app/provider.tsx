import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryConfig } from "@/libs/react-query";
import { AuthProvider } from "@/providers/auth";
import { AppRouter } from "./router";
import { StreamingProvider } from "@/providers/streaming";
import { ErrorBoundary } from "@/components/error-boundary";

const queryClient = new QueryClient({
  defaultOptions: queryConfig,
});

export const AppProvider = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools />
        <AuthProvider>
          <StreamingProvider>
            <AppRouter queryClient={queryClient} />
          </StreamingProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};
