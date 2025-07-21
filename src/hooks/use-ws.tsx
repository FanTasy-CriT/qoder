import * as React from "react";
import { useEffect, useRef, useState } from "react";

import { WebSocketContext } from "@/providers/web-sockets";
import type { BaseEventResponse } from "@/types/api";

export const useWebSocketConnection = () => {
  const context = React.useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within an WebSocketProvider");
  }
  return context;
};

/**
 * Session-aware WebSocket hook that filters messages to prevent cross-session streaming.
 * Only shows messages relevant to the current session.
 */
export const useSessionWebSocket = (sessionId: string) => {
  const context = React.useContext(WebSocketContext);
  if (!context) {
    throw new Error(
      "useSessionWebSocket must be used within a WebSocketProvider"
    );
  }

  const { sendJsonMessage, lastJsonMessage, readyState } = context;

  // Track the current active session for streaming
  const activeSessionRef = useRef<string | null>(null);
  const [sessionLastMessage, setSessionLastMessage] = useState<unknown>(null);

  useEffect(() => {
    // When sessionId changes, update the active session and clear any streaming
    if (sessionId !== activeSessionRef.current) {
      activeSessionRef.current = sessionId;
      setSessionLastMessage(null); // Clear previous session's messages
    }
  }, [sessionId]);

  useEffect(() => {
    if (!lastJsonMessage) return;

    const event = lastJsonMessage as BaseEventResponse;

    // Handle different event types and their session association
    if (event.event === "processing_session") {
      // Processing session events include session_id - check if it matches current session
      const processingEvent = event.data as unknown as {
        session_id: string;
        assistant_id: string;
      };
      if (processingEvent.session_id === sessionId) {
        activeSessionRef.current = sessionId; // Mark this as the active streaming session
        setSessionLastMessage(lastJsonMessage);
      }
      // If session doesn't match, don't process this message
    } else if (event.event === "agent_response") {
      // Agent response events (token, message, etc.) - only process if this session is actively streaming
      if (activeSessionRef.current === sessionId) {
        setSessionLastMessage(lastJsonMessage);

        // If "done" event, clear the active session
        if (event.data.type === "done") {
          activeSessionRef.current = null;
        }
      }
      // If session doesn't match, don't process this message
    } else if (event.event === "connection_established") {
      // Connection events are global
      setSessionLastMessage(lastJsonMessage);
    }
  }, [lastJsonMessage, sessionId]);

  return {
    sendJsonMessage,
    lastJsonMessage: sessionLastMessage,
    readyState,
  };
};
