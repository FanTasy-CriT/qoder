import { useEffect, useState } from "react";

import { useSessionWebSocket } from "@/hooks/use-ws";

import { createPage } from "@/utils/dynamic-rendering/service";
import type {
  AgentResponseFunctionCallEvent,
  AgentResponseTokenStreamEvent,
  BaseEventResponse,
} from "@/types/api";

import { type BuildMessageSchema } from "@/utils/build-message-schema";
import { useComponent } from "@/hooks/use-component";
import { eventComponentRendering } from "@/utils/event-component-rendering";
import { CopyTextButton } from "./copy-text-button";
// import { useQueryClient } from "@tanstack/react-query";
// import type { Message } from "react-hook-form";

let tok: string = "";

export const ResponseStream = ({
  showTools,
  handleShowTools,
  handleBuildMessage,
  sessionId,
}: {
  showTools: boolean;
  handleShowTools: (value: boolean) => void;
  handleBuildMessage: (
    type: "message" | "tool_call",
    data: BuildMessageSchema
  ) => void;
  sessionId: string;
}) => {
  const { lastJsonMessage } = useSessionWebSocket(sessionId);
  const [curEvent, setCurEvent] = useState<BaseEventResponse | null>(null);

  // const queryClient = useQueryClient();

  // const [queue, setQueue] = useState<(Message & { id: string })[]>([]);

  // const queryClient = useQueryClient();
  // const [newMessages, setNewMessages] = useState<{
  //   toolCalls: (Message & { id: string })[];
  //   messages: (Message & { id: string })[];
  // }>({
  //   toolCalls: [],
  //   messages: [],
  // });

  const {
    container,
    currentComponent,
    onCurrentComponentChange,
    onToolCallComponentChange,
  } = useComponent();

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

  // const handleCurrentComponent = (event: BaseEventResponse) => {
  //   // diff agent response type is also considered a different event
  //   if (event.event === "agent_response") {
  //     if (event.data.type !== curEvent?.data.type) {
  //       setCurEvent(event);
  //       // Conditions for pushing to container:
  //       // 1. if event.data.type (upcoming event) is of type "web_search" and the curEvent.data.type (previous event)
  //       // is of type "function_call_output", then DO NOT PUSH TO CONTAINER since it's still doing search
  //       // 2. do not push loading components
  //       if (event.data.type === "function_call") {
  //         const evt = event.data as AgentResponseFunctionCallEvent;
  //         if (
  //           evt.name === "web_search" &&
  //           curEvent?.data.type === "function_call_output"
  //         ) {
  //           // skip?
  //         }
  //       } else {
  //       }
  //       if (currentComponent && currentComponent.type !== "ChatLoading") {
  //         container.data.items?.push(currentComponent);
  //       }
  //     }
  //     // save the tokens so we can copy later
  //     if (event.data.type === "token") {
  //       const evt = event.data as AgentResponseTokenStreamEvent;
  //       tok += evt.delta;
  //     }
  //     if (event.data.type === "done") {
  //       tok = "";
  //       handleShowTools(true);
  //       onCurrentComponentChange(null);
  //     }
  //   }
  //   if (event.event !== curEvent?.event) {
  //     setCurEvent(event);
  //     // add component to permanent component
  //     if (currentComponent && currentComponent.type !== "ChatLoading") {
  //       container.data.items?.push(currentComponent);
  //     }
  //   }

  //   const newComp = eventComponentRendering({
  //     event,
  //     curComponent: currentComponent,
  //     onBuildMessage: handleBuildMessage,
  //   });
  //   onCurrentComponentChange(newComp);
  // };

  const handleCurrentComponent = (event: BaseEventResponse) => {
    if (event.event === "agent_response") {
      if (event.data.type !== curEvent?.data.type) {
        // advance our curEvent
        setCurEvent(event);

        // === decide if we should push currentComponent ===
        let shouldPush = true;

        // 1️⃣ Skip when we’re starting a new web_search immediately
        //    after a function_call_output (i.e. still streaming web results)
        if (event.data.type === "function_call") {
          const fn = event.data as AgentResponseFunctionCallEvent;
          if (
            fn.name === "web_search" &&
            curEvent?.data.type === "function_call_output"
          ) {
            shouldPush = false;
          }
        }

        // 2️⃣ Also skip any loading spinners
        if (currentComponent?.type === "ChatLoading") {
          shouldPush = false;
        }

        // 3️⃣ Finally, if we still want to push, do it:
        if (shouldPush && currentComponent) {
          //
          container.data.items?.push(currentComponent);
        }
      }

      // your existing token / done logic…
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

    // this handles the "event boundary" push below
    if (event.event !== curEvent?.event) {
      setCurEvent(event);
      if (currentComponent && currentComponent.type !== "ChatLoading") {
        container.data.items?.push(currentComponent);
      }
    }

    // and finally re-create the live component
    const newComp = eventComponentRendering({
      event,
      curComponent: currentComponent,
      onBuildMessage: handleBuildMessage,
      onToolCallComponentChange,
    });
    onCurrentComponentChange(newComp);
  };

  useEffect(() => {
    const event = lastJsonMessage as BaseEventResponse;
    if (!event) return;
    console.log(event);
    handleCurrentComponent(event);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastJsonMessage]);

  return (
    <>
      {createPage(container)}
      {currentComponent && createPage(currentComponent)}
      {showTools && <CopyTextButton text={tok} />}
    </>
  );
};
