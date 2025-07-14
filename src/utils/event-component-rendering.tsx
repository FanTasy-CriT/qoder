import { v4 as uuid } from "uuid";

import type {
  AgentResponseFunctionCallEvent,
  AgentResponseMessageOutputEvent,
  AgentResponseTokenStreamEvent,
  BaseEventResponse,
} from "@/types/api";
import type { IComponent } from "./dynamic-rendering/service";
import { COMPONENT_RENDER_DEFAULT_PROPS } from "./vars";
import type { BuildMessageSchema } from "./build-message-schema";
import type { MessageOutputType } from "@/types/models";

type EventComponentRendering = {
  event: BaseEventResponse;
  curComponent: IComponent | null;
  onBuildMessage: (
    type: "message" | "tool_call",
    data: BuildMessageSchema
  ) => void;
};
export const eventComponentRendering = ({
  event,
  curComponent,
  onBuildMessage,
}: EventComponentRendering): IComponent | null => {
  const data = event.data;
  const defaultProps = COMPONENT_RENDER_DEFAULT_PROPS[data.type];
  if (event.event === "connection_established") {
    return null;
  }
  if (event.event === "processing_session") {
    return {
      type: "ChatLoading",
      data: {
        id: uuid(),
      },
    };
  }
  if (event.event === "agent_response") {
    switch (data.type) {
      case "agent_switch": {
        return {
          type: "ChatLoading",
          data: {
            id: uuid(),
          },
        };
      }
      case "file_search_call": {
        return {
          type: "ToolCallIndicatorBadge",
          data: {
            ...defaultProps,
            id: uuid(),
          },
        };
      }
      case "token": {
        const tokenData = data as AgentResponseTokenStreamEvent;

        return {
          type: "ChatBubble",
          data: {
            ...defaultProps,
            id: uuid(),
            content: (curComponent?.data.content || "") + tokenData.delta,
            isUser: false,
            isStreaming: true,
          },
        };
      }
      case "function_call": {
        const functionCallData = data as AgentResponseFunctionCallEvent;
        // const args = JSON.parse(functionCallData.arguments) as {
        //   artifact_type: string;
        //   title: string;
        //   body: string;
        // };
        onBuildMessage("tool_call", {
          isUser: false,
          newAttachments: undefined,
          message: functionCallData.arguments,
          outputType: event.data.type as MessageOutputType,
        });
        // return {
        //   type: "FunctionToolCallAccordion",
        //   data: {
        //     ...defaultProps,
        //     id: uuid(),
        //     title: `${args.artifact_type} | ${args.title}`,
        //     items: [
        //       {
        //         type: "Paragraph",
        //         data: {
        //           id: uuid(),
        //           text: args.body,
        //         },
        //       },
        //     ],
        //   },
        // };
        return null;
      }
      case "web_search_call": {
        onBuildMessage("tool_call", {
          isUser: false,
          newAttachments: undefined,
          message: "",
          outputType: event.data.type as MessageOutputType,
        });
        return {
          type: "ToolCallIndicatorBadge",
          data: {
            ...defaultProps,
            id: uuid(),
          },
        };
      }
      case "message": {
        const agentResponseData = data as AgentResponseMessageOutputEvent;
        onBuildMessage("message", {
          isUser: false,
          newAttachments: undefined,
          message: agentResponseData.content.map((d) => d.text).join(""),
        });
        return null;
        // return {
        //   type: "ChatBubble",
        //   data: {
        //     ...defaultProps,
        //     id: uuid(),
        //     text: agentResponseData.content.map((d) => d.text).join(""),
        //   },
        // };
      }
    }
  }
  return null;
};
