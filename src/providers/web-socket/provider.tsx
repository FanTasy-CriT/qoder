import { useMemo, type ReactNode } from "react";
import useWebSocket from "react-use-websocket";
import { useAuth } from "@/hooks/use-auth";
import { WebSocketContext } from "./context";

export const WebSocketProvider = ({ children }: { children: ReactNode }) => {
  const { apiKey, logout } = useAuth();
  const socketUrl = `${import.meta.env.VITE_WS_URL}/ws/main`;
  const options = useMemo(
    () => ({
      queryParams: { api_key: apiKey! },
      share: false,
      shouldReconnect: () => false,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onError(event: any) {
        if (event.type === "error") {
          logout();
        }
      },
    }),
    [apiKey, logout]
  );

  const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket(
    socketUrl,
    options
  );

  return (
    <WebSocketContext.Provider
      value={{ sendJsonMessage, lastJsonMessage, readyState }}
    >
      {children}
    </WebSocketContext.Provider>
  );
};
