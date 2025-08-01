import { v4 as uuid } from "uuid";

import { useComponent } from "@/hooks/use-component";
import { useWebSocketConnection } from "@/hooks/use-ws";
import type { AgentResponseToken, Event } from "@/types/chat-types/ws";
import { buildMessageSchemaFromEvent } from "@/utils/build-message-schema";
import { createPage, type IComponent } from "@/utils/dynamic-rendering/service";
import { eventComponentRender } from "@/utils/event-component-rendering";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChatBubble } from "./chat-bubble";
import { CopyTextButton } from "./copy-text-button";

const getGroupKey = (e: Event) => {
  // We only care about agent responses
  if (e.event !== "agent_response") return null;
  const t = e.data.type;
  if (t === "agent_switch") return "AGENT_SWITCH";
  if (t === "function_call" || t === "function_call_output") return "FUNCTION";
  if (t === "token") return "TOKEN";
  if (t === "message") return "MESSAGE";
  return null;
};

// const useStreamingBatcher = (
//   queryKey: unknown[],
//   sessionId: string,
//   handleScrollToBottom: () => void,
//   handleSetContainerHeight: (height: string) => void
// ) => {
//   const { lastJsonMessage } = useSessionWebSocket(sessionId);

//   const { currentComponent, onCurrentComponentChange } = useComponent();

//   const queryClient = useQueryClient();
//   // holds the current batch of same-kind events
//   type StreamingMessage = ReturnType<typeof buildMessageSchemaFromEvent>;
//   const batchRef = useRef<StreamingMessage[]>([]);

//   // the groupKey of that batch
//   const currentKeyRef = useRef<
//     "FUNCTION" | "TOKEN" | "MESSAGE" | "AGENT_SWITCH" | null
//   >(null);
//   const prevEventRef = useRef<Event | null>(null);

//   const flush = () => {
//     const batch = batchRef.current;
//     if (batch.length) {
//       if (batchRef.current === undefined) return;
//       queryClient.setQueryData<StreamingMessage[]>(queryKey, (old = []) => [
//         ...old,
//         ...batchRef.current,
//       ]);
//       batchRef.current = [];
//       currentKeyRef.current = null;
//     }
//   };

//   useEffect(() => {
//     const ev = lastJsonMessage as Event | null;
//     if (!ev) return;

//     const k = getGroupKey(ev);
//     if (currentKeyRef.current && currentKeyRef.current !== k) {
//       // kind changed → flush old batch first
//       flush();
//     }

//     if (ev.event === "processing_session") {
//       handleScrollToBottom();
//       handleSetContainerHeight("h-[10vh]");
//     }

//     if (ev.data?.type === "agent_switch") {
//       handleScrollToBottom();
//       handleSetContainerHeight("h-[10vh]");
//     }

//     if (ev.data?.type === "done") {
//       flush();
//       handleSetContainerHeight("h-[10vh]");
//       return;
//     }

//     const newComponent = eventComponentRender({
//       curComponent: currentComponent,
//       event: ev,
//       prevEvent: prevEventRef.current,
//     });
//     onCurrentComponentChange(newComponent);

//     // event changed
//     if (ev.data.type !== prevEventRef.current?.data.type) {
//       prevEventRef.current = ev;
//     }

//     // don't push tokens to queue
//     if (ev.data.type === "token") return;

//     // We will build a schema to push to the messages array
//     currentKeyRef.current = k;
//     const message = buildMessageSchemaFromEvent({
//       isUser: false,
//       event: ev,
//     });

//     if (!message) return;

//     batchRef.current.push(message);

//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [lastJsonMessage]);

//   return { flush, currentComponent };
// };

export const ResponseStreamV2 = ({
  handleScrollToBottom,
  showCopyTextButton,
  handleShowCopyTextButton,
  handlePushMessageToBatch,
}: // flush,
// currentKeyRef,
// handlePushMessageToBatch,
{
  // accountId: string;
  // sessionId: string;
  // organizationId: string;
  showCopyTextButton: boolean;
  handleScrollToBottom: () => void;
  handleShowCopyTextButton: () => void;
  // flush: (newMessage?: ReturnType<typeof buildMessageSchemaFromEvent>) => void;
  // currentKeyRef: React.RefObject<"FUNCTION" | "TOKEN" | "MESSAGE" | null>;
  handlePushMessageToBatch: (
    message: ReturnType<typeof buildMessageSchemaFromEvent>
  ) => void;
}) => {
  const { lastJsonMessage } = useWebSocketConnection();

  // the groupKey of that batch
  const currentKeyRef = useRef<
    "FUNCTION" | "TOKEN" | "MESSAGE" | "AGENT_SWITCH" | null
  >(null);

  const {
    container,
    currentComponent,
    onAddCurrentComponentToContainer,
    onCurrentComponentChange,
  } = useComponent();

  const [message, setMessage] = useState<string>("");
  const [containerHeight, setContainerHeight] = useState<string>("");

  const prevEventRef = useRef<Event | null>(null);
  const tokenRef = useRef<string>("");

  const handleKindChange = (
    key: "FUNCTION" | "TOKEN" | "MESSAGE" | "AGENT_SWITCH" | null
  ) => {
    if (key === "TOKEN") {
      // we don't use the current component object for token events
      // because we need to update the tokenRef
      if (currentComponent !== null) {
        onCurrentComponentChange(null);
      }
    }

    // if tokens are done, we need to create a new chat bubble component
    // to push to the container
    if (currentKeyRef.current === "TOKEN") {
      // console.log("Push tokens to container");
      const newChatBubble: IComponent = {
        type: "ChatBubble",
        data: {
          id: uuid(),
          content: tokenRef.current,
          isUser: false,
          isStreaming: true,
          from: "pushing token to chat",
        },
      };

      // Use the proper method to add to container
      // onCurrentComponentChange(newChatBubble);
      onAddCurrentComponentToContainer(newChatBubble);

      setMessage(tokenRef.current);
      tokenRef.current = "";
    }

    if (currentKeyRef.current === "FUNCTION") {
      if (currentComponent !== null) {
        // console.log("Set isSearching to false");
        currentComponent.data.isSearching = false;
        currentComponent.data.hasMoreSearches = true;
        currentComponent.data.title = "Searched the Web";
      }
    }

    if (currentComponent !== null && currentComponent.type !== "ChatLoading") {
      onAddCurrentComponentToContainer(null);
    }
  };
  useEffect(() => {
    const event = lastJsonMessage as Event | null;
    if (!event) return;

    if (
      event.event === "processing_session"
      // event.data.type === "agent_switch"
    ) {
      // handleScrollToBottom();
      setContainerHeight("h-[50vh]");
    }

    // get the group key of the current event. This group key is now the current.
    const key = getGroupKey(event);

    // if previous exists and previous is not the same as current
    if (currentKeyRef.current !== key) {
      // kind changed → flush current component to container first
      // console.log(
      //   `kind changed ${currentKeyRef.current} → ${key} | flush current component to container first`
      // );
      // console.log({ currentComponent });
      // console.log({ container });
      handleKindChange(key);
    }

    currentKeyRef.current = key;

    // handle token differently
    if (currentKeyRef.current === "TOKEN") {
      const tokenEvent = event as AgentResponseToken;
      tokenRef.current += tokenEvent.data.delta;
      return;
    }

    const newComponent = eventComponentRender({
      curComponent: currentComponent,
      event: event,
      prevEvent: prevEventRef.current,
    });
    // if (currentKeyRef.current === "FUNCTION") {
    //   console.log({ newComponent });
    // }
    onCurrentComponentChange(newComponent);

    // agent_switch event changed
    if (event.data.type !== prevEventRef.current?.data.type) {
      prevEventRef.current = event;
    }

    if (event.data.type === "done") {
      handleShowCopyTextButton();
    }

    // keep pushing messages regardless of the group key
    const message = buildMessageSchemaFromEvent({
      isUser: false,
      event: event,
    });
    if (!message) return;
    handlePushMessageToBatch(message);
  }, [lastJsonMessage]);

  useEffect(() => {
    handleScrollToBottom();
  }, [containerHeight]);

  const memoizedContainerPage = useMemo(
    () => createPage(container),
    [container, currentComponent]
  );
  const memoizedCurrentComponentPage = useMemo(
    () => createPage(currentComponent),
    [currentComponent]
  );

  return (
    <div className={`transition-all duration-300 ${containerHeight}`}>
      {memoizedContainerPage}
      {memoizedCurrentComponentPage}
      {showCopyTextButton && <CopyTextButton text={message} />}
      <ChatBubble content={tokenRef.current} isUser={false} />
    </div>
  );
};
