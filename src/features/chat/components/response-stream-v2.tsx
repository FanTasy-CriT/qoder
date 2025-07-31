import { useComponent } from "@/hooks/use-component";
import { useSessionWebSocket } from "@/hooks/use-ws";
import type { Event } from "@/types/chat-types/ws";
import { buildMessageSchemaFromEvent } from "@/utils/build-message-schema";
import { createPage } from "@/utils/dynamic-rendering/service";
import { eventComponentRender } from "@/utils/event-component-rendering";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

const getGroupKey = (e: Event) => {
  // We only care about agent responses
  if (e.event !== "agent_response") return null;
  const t = e.data.type;
  if (t === "function_call" || t === "function_call_output") return "FUNCTION";
  if (t === "token") return "TOKEN";
  if (t === "message") return "MESSAGE";
  return null;
};

const useStreamingBatcher = (
  queryKey: unknown[],
  sessionId: string,
  handleScrollToBottom: () => void,
  handleSetContainerHeight: (height: string) => void
) => {
  const { lastJsonMessage } = useSessionWebSocket(sessionId);

  const { currentComponent, onCurrentComponentChange } = useComponent();

  const queryClient = useQueryClient();
  // holds the current batch of same-kind events
  type StreamingMessage = ReturnType<typeof buildMessageSchemaFromEvent>;
  const batchRef = useRef<StreamingMessage[]>([]);

  // the groupKey of that batch
  const currentKeyRef = useRef<"FUNCTION" | "TOKEN" | "MESSAGE" | null>(null);
  const prevEventRef = useRef<Event | null>(null);

  const flush = () => {
    const batch = batchRef.current;
    if (batch.length) {
      if (batchRef.current === undefined) return;
      queryClient.setQueryData<StreamingMessage[]>(queryKey, (old = []) => [
        ...old,
        ...batchRef.current,
      ]);
      batchRef.current = [];
      currentKeyRef.current = null;
    }
  };

  useEffect(() => {
    const ev = lastJsonMessage as Event | null;
    if (!ev) return;

    const k = getGroupKey(ev);
    if (currentKeyRef.current && currentKeyRef.current !== k) {
      // kind changed → flush old batch first
      flush();
    }

    if (ev.event === "processing_session") {
      handleScrollToBottom();
      handleSetContainerHeight("h-[10vh]");
    }

    if (ev.data?.type === "agent_switch") {
      handleScrollToBottom();
      handleSetContainerHeight("h-[10vh]");
    }

    if (ev.data?.type === "done") {
      flush();
      handleSetContainerHeight("h-[10vh]");
      return;
    }

    const newComponent = eventComponentRender({
      curComponent: currentComponent,
      event: ev,
      prevEvent: prevEventRef.current,
    });
    onCurrentComponentChange(newComponent);

    // event changed
    if (ev.data.type !== prevEventRef.current?.data.type) {
      prevEventRef.current = ev;
    }

    // don't push tokens to queue
    if (ev.data.type === "token") return;

    // We will build a schema to push to the messages array
    currentKeyRef.current = k;
    const message = buildMessageSchemaFromEvent({
      isUser: false,
      event: ev,
    });

    if (!message) return;

    batchRef.current.push(message);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastJsonMessage]);

  return { flush, currentComponent };
};

export const ResponseStreamV2 = ({
  accountId,
  sessionId,
  organizationId,
  handleScrollToBottom,
}: // flush,
// currentKeyRef,
// handlePushMessageToBatch,
{
  accountId: string;
  sessionId: string;
  organizationId: string;
  handleScrollToBottom: () => void;
  // flush: (newMessage?: ReturnType<typeof buildMessageSchemaFromEvent>) => void;
  // currentKeyRef: React.RefObject<"FUNCTION" | "TOKEN" | "MESSAGE" | null>;
  // handlePushMessageToBatch: (
  //   message: ReturnType<typeof buildMessageSchemaFromEvent>
  // ) => void;
}) => {
  // const { lastJsonMessage } = useWebSocketConnection();

  // const {
  //   container,
  //   currentComponent,
  //   onCurrentComponentChange,
  //   onToolCallComponentChange,
  // } = useComponent();

  // let tok = "";
  // /**
  //  * We have two queues: container and message queue
  //  * The container queue is to ensure smooth transition when pushing new message data
  //  * The message queue is for grouping transformed events and pushing the group
  //  * to the query data when needed
  //  */
  // const handleSendMessage = (event: Event) => {
  //   const k = getGroupKey(event);
  //   // Check if we're on a different group now
  //   // if previous exists and previous is not the same as current
  //   if (currentKeyRef.current && currentKeyRef.current !== k) {
  //     // reset token
  //     tok = "";
  //     // flush old batch
  //     flush();
  //   }

  //   // we don't need to queue tokens
  //   if (event.data.type === "token") {
  //     const tokenEvent = event as AgentResponseToken;
  //     tok += tokenEvent.data.delta;
  //     return;
  //   }

  //   // create a message schema from the event
  //   const message = buildMessageSchemaFromEvent({
  //     isUser: false,
  //     event: event,
  //   });
  //   if (!message) return;
  //   // push the newly created message for queueing to flush later if
  //   // the next event type is a different group
  //   handlePushMessageToBatch(message);
  // };

  // useEffect(() => {
  //   const event = lastJsonMessage as Event | null;
  //   if (!event) return;
  //   handleSendMessage(event);
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [lastJsonMessage]);

  const [containerHeight, setContainerHeight] = useState("");
  const handleSetContainerHeight = (height: string) => {
    setContainerHeight(height);
  };
  const { currentComponent } = useStreamingBatcher(
    [
      "organization",
      organizationId,
      "account",
      accountId,
      "session",
      sessionId,
      "messages",
    ],
    sessionId,
    handleScrollToBottom,
    handleSetContainerHeight
  );

  return (
    <div className={`${containerHeight} transition-all duration-300`}>
      {createPage(currentComponent)}
    </div>
  );
};
