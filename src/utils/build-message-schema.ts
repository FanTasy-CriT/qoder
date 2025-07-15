import { v4 as uuid } from "uuid";
import type {
  Message,
  MessageOutputFunctionCallType,
  MessageOutputMessageType,
  MessageOutputType,
} from "@/types/models";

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

  // Handle different output types for assistant messages
  switch (outputType) {
    case "message":
      return {
        ...baseMessage,
        output: {
          id: uuid(),
          status: "completed" as const,
          type: "message" as const,
          role: "assistant" as const,
          content: [
            {
              type: "output_text" as const,
              text: message,
              annotations: [],
              logprops: [],
            },
          ],
        },
      } as Message<MessageOutputMessageType> & { id: string };

    case "function_call":
      return {
        ...baseMessage,
        output: {
          id: uuid(),
          status: "completed" as const,
          type: "function_call" as const,
          arguments: message,
          call_id: uuid(),
          name: "unknown_function",
        },
      } as Message<MessageOutputFunctionCallType> & { id: string };

    default:
      return {
        ...baseMessage,
        output: {
          id: uuid(),
          status: "completed" as const,
          type: "message" as const,
          role: "assistant" as const,
          content: [
            {
              type: "output_text" as const,
              text: message,
              annotations: [],
              logprops: [],
            },
          ],
        },
      } as Message<MessageOutputMessageType> & { id: string };
  }
};
