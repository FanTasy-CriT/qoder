import { v4 as uuid } from "uuid";
import JSON5 from "json5";
import type {
  AgentResponseFunctionCallEvent,
  AgentResponseFunctionCallEventSaveArtifactsArguments,
  AgentResponseFunctionCallEventSearchArtifactsArguments,
  AgentResponseMessageOutputEvent,
  AgentResponseTokenStreamEvent,
  BaseEventResponse,
} from "@/types/api";
import type { AgentResponseToken, Event } from "@/types/chat-types/ws";
import type { IComponent } from "./dynamic-rendering/service";
import { COMPONENT_RENDER_DEFAULT_PROPS } from "./vars";
import type { BuildMessageSchema } from "./build-message-schema";
import type { MessageOutputType } from "@/types/models";
import type {
  FunctionCall,
  FunctionCallOutput,
  WebSearchOutput,
  WebSearchArguments,
} from "@/types/chat-types/common";

type EventComponentRendering = {
  event: BaseEventResponse;
  curComponent?: IComponent | null;
  onBuildMessage: (
    type: "message" | "tool_call",
    data: BuildMessageSchema
  ) => void;
  onToolCallComponentChange: (component: IComponent) => void;
};

export const eventComponentRendering = ({
  event,
  curComponent,
  onBuildMessage,
  onToolCallComponentChange,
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
      // case "file_search_call": {
      //   // return {
      //   //   type: "ToolCallIndicatorBadge",
      //   //   data: {
      //   //     ...defaultProps,
      //   //     id: uuid(),
      //   //   },
      //   // };
      //   return null;
      // }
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
        let component: IComponent | null = null;
        // Search Artifacts Function Call
        if (functionCallData.name === "search_artifacts") {
          const args = JSON.parse(
            functionCallData.arguments
          ) as AgentResponseFunctionCallEventSearchArtifactsArguments;
          component = {
            type: "ToolCallIndicatorBadge",
            data: {
              ...defaultProps["search_artifacts"],
              text: `${args.query}`,
              id: uuid(),
            },
          };

          // Save Artifacts Function Call
        } else if (functionCallData.name === "save_artifact") {
          const args = JSON.parse(
            functionCallData.arguments
          ) as AgentResponseFunctionCallEventSaveArtifactsArguments;
          component = {
            type: "SaveArtifactDropdown",
            data: {
              ...defaultProps,
              title: args.title,
              id: uuid(),
            },
          };
          // Web Search Function Call
        } else if (functionCallData.name === "web_search") {
          const args = JSON.parse(functionCallData.arguments) as {
            search_term: string;
            num_results: number;
            country: string;
            language: string;
          };
          component = {
            type: "ToolCallIndicatorBadge",
            data: {
              ...defaultProps["web_search"],
              text: "Searching...",
              id: uuid(),
            },
          };
          // We will push this to container later after web search is done
          onToolCallComponentChange({
            type: "ToolCallIndicatorBadge",
            data: {
              ...defaultProps["web_search"],
              text: `Searching: ${args.search_term}`,
              id: uuid(),
            },
          });
        }
        onBuildMessage("tool_call", {
          isUser: false,
          newAttachments: undefined,
          message: functionCallData.arguments,
          outputType: event.data.type as MessageOutputType,
        });
        return component;
      }
      case "function_call_output": {
        // We will push this to container later after web search is done
        onToolCallComponentChange({
          type: "ToolCallIndicatorBadge",
          data: {
            text: "test",
            id: uuid(),
          },
        });
        return {
          type: "ToolCallIndicatorBadge",
          data: {
            ...defaultProps["web_search"],
            text: "something something",
            id: uuid(),
          },
        };
      }
      // case "web_search_call": {
      //   onBuildMessage("tool_call", {
      //     isUser: false,
      //     newAttachments: undefined,
      //     message: "",
      //     outputType: event.data.type as MessageOutputType,
      //   });
      //   return {
      //     type: "ToolCallIndicatorBadge",
      //     data: {
      //       ...defaultProps,
      //       id: uuid(),
      //     },
      //   };
      // }
      case "message": {
        const agentResponseData = data as AgentResponseMessageOutputEvent;
        onBuildMessage("message", {
          isUser: false,
          newAttachments: undefined,
          message: agentResponseData.content.map((d) => d.text).join(""),
        });
        return null;
      }
    }
  }
  return null;
};

export const eventComponentRender = ({
  curComponent,
  event,
  prevEvent,
}: {
  curComponent: IComponent | null;
  event: Event;
  prevEvent?: Event | null;
}): IComponent | null => {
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
        console.log("rendering agent_switch");
        return {
          type: "ChatLoading",
          data: {
            id: uuid(),
          },
        };
      }
      case "token": {
        const data = event as AgentResponseToken;
        console.log("rendering token");
        return {
          type: "ChatBubble",
          data: {
            id: uuid(),
            content: (curComponent?.data.content || "") + data.data.delta,
            isUser: false,
            isStreaming: true,
          },
        };
      }
      case "function_call": {
        const data = event.data as FunctionCall;
        console.log("rendering function_call");
        if (data.name === "web_search") {
          const args = JSON5.parse(data.arguments) as WebSearchArguments;

          // If we already have a web search component with results, show "loading more"
          if (
            curComponent &&
            curComponent.type === "EnhancedWebSearchIndicator" &&
            Array.isArray(curComponent.data.results) &&
            curComponent.data.results.length > 0
          ) {
            return {
              type: "EnhancedWebSearchIndicator",
              data: {
                ...curComponent.data,
                title: "Searching the web...",
                searchTerm: args.search_term,
                isSearching: true,
                hasMoreSearches: true,
                id: uuid(),
              },
            };
          }

          // Otherwise, show initial loading state
          return {
            type: "EnhancedWebSearchIndicator",
            data: {
              searchTerm: args.search_term,
              isSearching: true,
              results: [],
              totalResults: 0,
              hasMoreSearches: false,
              id: uuid(),
            },
          };
        }
        if (data.name === "search_artifacts") {
          console.log("rendering search_artifacts");
          return {
            type: "ToolCallIndicatorBadge",
            data: {
              text: "Searching in Memories...",
              id: uuid(),
            },
          };
        }
        if (data.name === "save_artifact") {
          console.log("rendering save_artifact");
          return {
            type: "ToolCallIndicatorBadge",
            data: {
              text: "Saving to Memory...",
              id: uuid(),
            },
          };
        }
        break;
      }
      case "function_call_output": {
        console.log("rendering function_call_output");
        if (prevEvent?.data.type !== "function_call") return null;
        const prevData = prevEvent.data as FunctionCall;
        const data = event.data as FunctionCallOutput;
        const props = defaultProps[prevData.name];

        if (prevData.name === "web_search") {
          console.log("specifically the web_search output");
          const output = JSON5.parse(data.output) as WebSearchOutput;
          const args = JSON5.parse(prevData.arguments) as WebSearchArguments;

          // If we already have a web search component with results, merge the new results
          if (
            curComponent &&
            curComponent.type === "EnhancedWebSearchIndicator" &&
            Array.isArray(curComponent.data.results)
          ) {
            const currentTotal =
              typeof curComponent.data.totalResults === "number"
                ? curComponent.data.totalResults
                : 0;
            return {
              type: "EnhancedWebSearchIndicator",
              data: {
                ...curComponent.data,
                searchTerm: args.search_term,
                title: "Searching the web...",
                isSearching: true,
                results: [
                  ...curComponent.data.results,
                  ...(output.results || []),
                ],
                totalResults: currentTotal + (output.total_results || 0),
                hasMoreSearches: false,
                id: uuid(),
              },
            };
          }

          // Otherwise, show initial results
          return {
            type: "EnhancedWebSearchIndicator",
            data: {
              searchTerm: args.search_term,
              isSearching: false,
              results: output.results || [],
              totalResults: output.total_results || 0,
              hasMoreSearches: false,
              id: uuid(),
            },
          };
        }
        if (prevData.name === "save_artifact") {
          console.log("specifically the save_artifact output");
          // const output = JSON5.parse(data.output) as SaveArtifactOutput;
          return {
            type: "ToolCallIndicatorBadge",
            data: {
              ...props,
              text: "Saved to Memories!",
              id: uuid(),
            },
          };
        }
        if (prevData.name === "search_artifacts") {
          console.log("specifically the search_artifacts output");
          // const output = JSON5.parse(data.output) as SearchArtifactOutput;
          return {
            type: "ToolCallIndicatorBadge",
            data: {
              ...props,
              text: `Searched to Memories.`,
              id: uuid(),
            },
          };
        }
        return null;
      }
      case "done": {
        console.log("rendering done");
        return curComponent;
      }
    }
  }
  console.log({ msg: "rendering none", event });
  return null;
};
