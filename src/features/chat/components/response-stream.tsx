import { useEffect, useState } from "react";

import { useWebSocketConnection } from "@/hooks/use-ws";

import { createPage } from "@/utils/dynamic-rendering/service";
import type {
  AgentResponseTokenStreamEvent,
  BaseEventResponse,
} from "@/types/api";

import { type BuildMessageSchema } from "@/utils/build-message-schema";
import { useComponent } from "@/hooks/use-component";
import { eventComponentRendering } from "@/utils/event-component-rendering";
import { CopyTextButton } from "./copy-text-button";

let tok: string = "";

export const ResponseStream = ({
  showTools,
  handleShowTools,
  handleBuildMessage,
}: {
  showTools: boolean;
  handleShowTools: (value: boolean) => void;
  handleBuildMessage: (
    type: "message" | "tool_call",
    data: BuildMessageSchema
  ) => void;
}) => {
  const { lastJsonMessage } = useWebSocketConnection();
  const [curEvent, setCurEvent] = useState<BaseEventResponse | null>(null);

  // const queryClient = useQueryClient();
  // const [newMessages, setNewMessages] = useState<{
  //   toolCalls: (Message & { id: string })[];
  //   messages: (Message & { id: string })[];
  // }>({
  //   toolCalls: [],
  //   messages: [],
  // });

  const { container, currentComponent, onCurrentComponentChange } =
    useComponent();

  // const handleCurrentComponent = (event: BaseEventResponse) => {
  //   // console.log(container);
  //   // If the event is not the same as the previous event, handle it
  //   if (event.data.type !== curEvent?.data.type) {
  //     if (event.data.type === "token" && currentComponent !== null) {
  //       onCurrentComponentChange(null);
  //     }
  //     // If previous event is of type token, push the component to the container
  //     if (curEvent?.data.type === "token") {
  //       console.log({ token: container });
  //       container.data.items?.push({
  //         type: "ChatBubble",
  //         data: {
  //           id: "token",
  //           text: tok,
  //         },
  //       });
  //       tok = "";
  //     }

  //     // if done streaming, append to query
  //     if (event.data.type === "done") {
  //       queryClient.setQueryData<Message[]>(
  //         ["messages", { account_id: accountId, session_id: sessionId }],
  //         (old = []) => [
  //           ...old,
  //           ...newMessages.toolCalls,
  //           ...newMessages.messages,
  //         ]
  //       );
  //       setNewMessages(() => ({
  //         toolCalls: [],
  //         messages: [],
  //       }));
  //       onClearContainer();
  //     }
  //   }

  //   setCurEvent(event);

  //   if (event.data.type === "token") {
  //     const evt = event.data as AgentResponseTokenStreamEvent;
  //     tok += evt.delta;
  //     return;
  //   }

  //   const newComp = eventComponentRendering({
  //     event,
  //     curComponent: currentComponent,
  //     onBuildMessage: handleBuildMessage2,
  //   });

  //   onCurrentComponentChange(newComp);
  // };

  const handleCurrentComponent = (event: BaseEventResponse) => {
    // diff agent response type is also considered a different event
    if (event.event === "agent_response") {
      if (event.data.type !== curEvent?.data.type) {
        setCurEvent(event);
        if (currentComponent && currentComponent.type !== "ChatLoading") {
          container.data.items?.push(currentComponent);
        }
      }
      // save the tokens so we can copy later
      if (event.data.type === "token") {
        const evt = event.data as AgentResponseTokenStreamEvent;
        tok += evt.delta;
      }
      if (event.data.type === "done") {
        tok = "";
        handleShowTools(true);
        onCurrentComponentChange(null);
      }
    }
    if (event.event !== curEvent?.event) {
      setCurEvent(event);
      // add component to permanent component
      if (currentComponent && currentComponent.type !== "ChatLoading") {
        container.data.items?.push(currentComponent);
      }
    }

    const newComp = eventComponentRendering({
      event,
      curComponent: currentComponent,
      onBuildMessage: handleBuildMessage,
    });
    onCurrentComponentChange(newComp);
  };

  useEffect(() => {
    const event = lastJsonMessage as BaseEventResponse;
    if (!event) return;
    handleCurrentComponent(event);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastJsonMessage]);

  return (
    <>
      {createPage(container)}
      {currentComponent && createPage(currentComponent)}
      {showTools && <CopyTextButton text={tok} />}
      {/* {curEvent?.data.type === "token" && (
        <ChatBubble content={tok} isUser={false} />
      )} */}
    </>
  );
};
