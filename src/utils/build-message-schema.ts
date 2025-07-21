import type {
  AgentResponseFunctionCall,
  AgentResponseFunctionCallOutput,
  Event,
} from "@/types/chat-types/ws";
import type {
  Message,
  MessageOutputFunctionCallType,
  MessageOutputMessageType,
  MessageOutputType,
} from "@/types/models";
import { v4 as uuid } from "uuid";

export type BuildMessageSchema = {
  isUser: boolean;
  message: string;
  newAttachments?: File[] | null;
  outputType?: MessageOutputType;
};

export const buildMessageSchema = ({
  isUser,
  message,
  newAttachments,
  outputType,
}: BuildMessageSchema) => {
  const baseMessage = {
    id: uuid(),
    sender: isUser ? ("user" as const) : ("assistant" as const),
    input: isUser
      ? {
          content: message,
        }
      : null,
    attachments: (newAttachments || []).map((file) => ({
      type: "file" as const,
      name: file.name,
      mimetype: file.type,
      size: file.size,
    })),
    user_id: "user-id",
    assistant_id: "assistant-id",
    organization_id: "organization-id",
    session_id: "session-id",
    account_id: "account-id",
  };

  if (isUser) {
    return {
      ...baseMessage,
      output: null,
    };
  }

  // if (outputType === "web_search_call") {
  //   return {
  //     ...baseMessage,
  //     id: uuid(),
  //     sender: "assistant",
  //     input: null,
  //     output: {
  //       id: uuid(),
  //       status: "completed",
  //       type: "web_search_call",
  //       action: {
  //         type: "search",
  //         query: "",
  //       },
  //     },
  //     attachments: [],
  //   } as Message<MessageOutputWebSearchCallType> & { id: string };
  // }
  // if (outputType === "file_search_call") {
  //   return {
  //     ...baseMessage,
  //     id: uuid(),
  //     sender: "assistant",
  //     input: null,
  //     attachments: [],
  //     output: {
  //       id: uuid(),
  //       status: "completed",
  //       type: "file_search_call",
  //       results: [], // results don't matter
  //     },
  //   } as Message<MessageOutputFileSearchCallType> & { id: string };
  // }
  if (outputType === "function_call") {
    return {
      ...baseMessage,
      id: uuid(),
      sender: "assistant",
      input: null,
      attachments: [],
      output: {
        id: uuid(),
        type: "function_call",
        arguments: message,
        call_id: "",
        status: "completed",
      },
    } as Message<MessageOutputFunctionCallType> & { id: string };
  }
  return {
    ...baseMessage,
    id: uuid(),
    sender: "assistant",
    input: null,
    output: {
      id: uuid(),
      status: "completed",
      type: "message",
      content: [{ type: "output_text", text: message }],
    },
    attachments: [],
  };
};

export const buildMessageSchemaFromEvent = ({
  isUser,
  attachments,
  event,
  content,
}: {
  isUser: boolean;
  attachments?: File[] | null;
  event?: Event;
  content?: string;
}) => {
  const baseMessage = {
    user_id: "",
    assistant_id: "",
    organization_id: "",
    session_id: "",
    account_id: "",
  };

  if (isUser) {
    const newAttachments = (attachments || []).map((file) => ({
      type: "file",
      name: file.name,
      mimetype: file.type,
      size: file.size,
    }));

    return {
      ...baseMessage,
      id: uuid(),
      sender: "user",
      input: {
        content: content || "",
      },
      output: null,
      attachments: newAttachments,
    };
  }

  if (!event) return;

  if (event.event === "agent_response") {
    const baseAgentResponseMessage = {
      ...baseMessage,
      input: null,
      sender: "assistant",
      attachments: [],
      id: uuid(),
    };
    switch (event.data.type) {
      case "function_call": {
        const evt = event as AgentResponseFunctionCall;
        return {
          ...baseAgentResponseMessage,
          id: uuid(),
          output: {
            ...evt.data,
          },
        };
      }
      case "function_call_output": {
        const evt = event as AgentResponseFunctionCallOutput;
        return {
          ...baseAgentResponseMessage,
          id: uuid(),
          output: {
            ...evt.data,
          },
        };
      }
      case "token": {
        return {
          ...baseAgentResponseMessage,
          output: {
            ...event.data,
          },
        };
      }
      case "message": {
        return {
          ...baseAgentResponseMessage,
          output: {
            ...event.data,
          },
        };
      }
      default: {
        return null;
      }
    }
  }
  return null;
};
