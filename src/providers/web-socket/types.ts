import type { ReadyState } from "react-use-websocket";

export type WebSocketContextType<TReturnData = unknown> = {
  sendJsonMessage: (data: unknown) => void;
  lastJsonMessage: TReturnData;
  readyState: ReadyState;
};
