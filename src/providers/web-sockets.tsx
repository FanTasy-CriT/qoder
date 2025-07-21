// SocketProvider.tsx
import { useAuth } from "@/hooks/use-auth";
import { createContext, useMemo, type ReactNode } from "react";
import useWebSocket, { ReadyState } from "react-use-websocket";

export type WebSocketContext<TReturnData = unknown> = {
  sendJsonMessage: (data: unknown) => void;
  lastJsonMessage: TReturnData;
  readyState: ReadyState;
  // handleSetStreaming: (value: boolean) => void;
  // isStreaming: boolean;
};

export const WebSocketContext = createContext<WebSocketContext | null>(null);

export const WebSocketProvider = ({
  sessionId,
  children,
}: {
  sessionId?: string | null;
  children: ReactNode;
}) => {
  const { apiKey, logout } = useAuth();

  const socketUrl = `${import.meta.env.VITE_WS_URL}/ws/main`;
  const options = useMemo(
    () => ({
      queryParams: { api_key: apiKey!, session_id: sessionId! },
      share: false,
      // shouldReconnect: () => false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onError(event: any) {
        if (event.type === "error") {
          logout();
        }
      },
    }),
    [apiKey, sessionId, logout]
  );

  const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket(
    socketUrl,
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
