// SocketProvider.tsx
import { useAuth } from "@/hooks/use-auth";
import { createContext, useMemo, type ReactNode } from "react";
import useWebSocket, { ReadyState } from "react-use-websocket";

export type WebSocketContext<TReturnData = unknown> = {
  sendJsonMessage: (data: unknown) => void;
  lastJsonMessage: TReturnData;
  readyState: ReadyState;
};

export const WebSocketContext = createContext<WebSocketContext | null>(null);

export const WebSocketProvider = ({ children }: { children: ReactNode }) => {
  const { apiKey, logout } = useAuth();

  const socketUrl = `${import.meta.env.VITE_WS_URL}/ws/main`;
  const options = useMemo(() => {
    return {
      queryParams: { api_key: apiKey! },
      share: false,
      shouldReconnect: () => true,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onError(event: any) {
        if (event.type === "error") {
          // logout();
          console.error(event);
        }
      },
    };
  }, [apiKey, logout]);

  // Always connect with a single global connection
  const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket(
    apiKey ? socketUrl : null, // Only connect if we have an API key
    options
  );

  return (
    <WebSocketContext.Provider
      value={{
        sendJsonMessage,
        lastJsonMessage,
        readyState,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
};
